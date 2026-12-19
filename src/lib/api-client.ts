import { env } from "@/const/env"
import {
  ApiError,
  LICENSING_ERROR_CODES,
  type LicensingErrorPayload,
} from "./api-error"
import { getCsrfToken, setCsrfToken } from "./csrf"

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>

export interface ApiRequestOptions {
  endpoint: string
  method: HttpMethod
  params?: QueryParams
  body?: unknown
  headers?: Record<string, string>
  idempotencyKey?: string
  signal?: AbortSignal
  /** Bypass global 401/403 session interceptors (used by auth endpoints themselves). */
  skipAuthInterceptor?: boolean
}

interface AuthInterceptorHandlers {
  onUnauthenticated?: () => void
  onReauthRequired?: () => Promise<boolean>
  onPasswordChangeRequired?: () => void
  onMfaRequired?: () => void
}

const STATE_CHANGING_METHODS = new Set<HttpMethod>([
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
])

let handlers: AuthInterceptorHandlers = {}
let pendingReauthPromise: Promise<boolean> | null = null
let pendingCsrfSyncPromise: Promise<string | null> | null = null

/** Register global session/reauth handlers from AuthProvider. */
export function registerApiAuthHandlers(next: AuthInterceptorHandlers): void {
  handlers = next
}

function buildUrl(endpoint: string, params?: QueryParams): string {
  const base = env.apiBaseUrl.replace(/\/+$/, "")
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  const url = `${base}${path}`

  if (!params) {
    return url
  }
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      search.set(key, String(value))
    }
  }
  const query = search.toString()
  return query ? `${url}?${query}` : url
}

async function fetchCsrfToken(): Promise<string | null> {
  if (!pendingCsrfSyncPromise) {
    pendingCsrfSyncPromise = (async () => {
      try {
        const res = await fetch(buildUrl("/auth/csrf"), {
          method: "GET",
          credentials: "include",
        })
        if (!res.ok) {
          return null
        }
        const data = (await res.json()) as { csrf_token?: string }
        if (data?.csrf_token) {
          setCsrfToken(data.csrf_token)
          return data.csrf_token
        }
        return null
      } catch {
        return null
      } finally {
        pendingCsrfSyncPromise = null
      }
    })()
  }
  return pendingCsrfSyncPromise
}

async function syncCsrfTokenIfMissing(): Promise<string | null> {
  return getCsrfToken() ?? fetchCsrfToken()
}

async function requestReauthDeduplicated(): Promise<boolean> {
  if (!handlers.onReauthRequired) {
    return false
  }
  if (!pendingReauthPromise) {
    pendingReauthPromise = handlers.onReauthRequired().finally(() => {
      pendingReauthPromise = null
    })
  }
  return pendingReauthPromise
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const payload = (await response
    .json()
    .catch(() => null)) as LicensingErrorPayload | null
  const message =
    payload && typeof payload.message === "string" && payload.message.trim()
      ? payload.message
      : `Request failed with status ${response.status}`
  return new ApiError(message, response.status, payload ?? undefined)
}

async function parseSuccessResponse<TResponse>(
  response: Response
): Promise<TResponse> {
  if (response.status === 204) {
    return undefined as TResponse
  }
  const text = await response.text()
  if (!text) {
    return undefined as TResponse
  }
  return JSON.parse(text) as TResponse
}

function notifyAuthInterceptors(err: ApiError): void {
  if (err.status === 401) {
    handlers.onUnauthenticated?.()
  } else if (
    err.status === 403 &&
    err.code === LICENSING_ERROR_CODES.PASSWORD_CHANGE_REQUIRED
  ) {
    handlers.onPasswordChangeRequired?.()
  } else if (
    err.status === 403 &&
    err.code === LICENSING_ERROR_CODES.MFA_REQUIRED
  ) {
    handlers.onMfaRequired?.()
  }
}

async function executeFetch(options: ApiRequestOptions): Promise<Response> {
  const {
    endpoint,
    method,
    params,
    body,
    headers: extraHeaders,
    idempotencyKey,
    signal,
  } = options
  const isFormData = body instanceof FormData
  const headers = new Headers(extraHeaders)

  if (isFormData) {
    headers.delete("Content-Type")
  } else if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  if (idempotencyKey && !headers.has("Idempotency-Key")) {
    headers.set("Idempotency-Key", idempotencyKey)
  }

  if (STATE_CHANGING_METHODS.has(method) && !headers.has("X-CSRF-Token")) {
    const csrfToken =
      getCsrfToken() ??
      (endpoint === "/auth/login" ||
      endpoint === "/auth/password-reset/complete"
        ? null
        : await syncCsrfTokenIfMissing())
    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken)
    }
  }

  return fetch(buildUrl(endpoint, params), {
    method,
    credentials: "include",
    headers,
    signal,
    ...(body !== undefined && {
      body: isFormData ? body : JSON.stringify(body),
    }),
  })
}

/** Execute a typed JSON (or 204 No Content) request against the licensing backend. */
export async function apiRequest<TResponse = unknown>(
  options: ApiRequestOptions
): Promise<TResponse> {
  let response = await executeFetch(options)

  if (!response.ok) {
    let err = await parseErrorResponse(response)

    if (
      err.status === 403 &&
      err.code === LICENSING_ERROR_CODES.CSRF_INVALID &&
      STATE_CHANGING_METHODS.has(options.method)
    ) {
      const refreshedCsrf = await fetchCsrfToken()
      if (refreshedCsrf) {
        response = await executeFetch(options)
        if (response.ok) {
          return parseSuccessResponse<TResponse>(response)
        }
        err = await parseErrorResponse(response)
      }
    }

    if (!options.skipAuthInterceptor) {
      if (
        err.status === 403 &&
        err.code === LICENSING_ERROR_CODES.REAUTHENTICATION_REQUIRED
      ) {
        const reauthenticated = await requestReauthDeduplicated()
        if (reauthenticated) {
          response = await executeFetch(options)
          if (response.ok) {
            return parseSuccessResponse<TResponse>(response)
          }
          err = await parseErrorResponse(response)
        }
      }

      notifyAuthInterceptors(err)
    }

    throw err
  }

  return parseSuccessResponse<TResponse>(response)
}

/** Download a binary or JOSE attachment endpoint without attempting JSON parsing. */
export async function apiDownload(
  endpoint: string,
  params?: QueryParams
): Promise<{ blob: Blob; filename: string | null }> {
  const response = await executeFetch({ endpoint, method: "GET", params })
  if (!response.ok) {
    const err = await parseErrorResponse(response)
    notifyAuthInterceptors(err)
    throw err
  }
  const disposition = response.headers.get("Content-Disposition")
  const match = disposition?.match(/filename="?([^";]+)"?/i)
  const blob = await response.blob()
  return {
    blob,
    filename: match?.[1] ?? null,
  }
}
