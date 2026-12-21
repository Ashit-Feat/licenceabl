import type { FieldValues, Path, UseFormSetError } from "react-hook-form"

export const LICENSING_ERROR_CODES = {
  UNAUTHENTICATED: "LICENSING_UNAUTHENTICATED",
  FORBIDDEN: "LICENSING_FORBIDDEN",
  INVALID_TOKEN: "LICENSING_INVALID_TOKEN",
  CONFIGURATION_VALIDATION_FAILED: "LICENSING_CONFIGURATION_VALIDATION_FAILED",
  REVISION_CONFLICT: "LICENSING_REVISION_CONFLICT",
  IDEMPOTENCY_CONFLICT: "LICENSING_IDEMPOTENCY_CONFLICT",
  CSRF_INVALID: "LICENSING_CSRF_INVALID",
  ACCOUNT_LOCKED: "LICENSING_ACCOUNT_LOCKED",
  PASSWORD_CHANGE_REQUIRED: "LICENSING_PASSWORD_CHANGE_REQUIRED",
  MFA_REQUIRED: "LICENSING_MFA_REQUIRED",
  MFA_INVALID: "LICENSING_MFA_INVALID",
  REAUTHENTICATION_REQUIRED: "LICENSING_REAUTHENTICATION_REQUIRED",
  STAFF_NOT_FOUND: "LICENSING_STAFF_NOT_FOUND",
  LAST_ADMIN_PROTECTED: "LICENSING_LAST_ADMIN_PROTECTED",
  DUPLICATE_CONTACT: "LICENSING_DUPLICATE_CONTACT",
} as const

export interface LicensingValidationErrorItem {
  loc: Array<string | number>
  msg: string
}

export interface LicensingErrorPayload {
  schema_version?: string
  code?: string
  message?: string
  request_id?: string | null
  details?: Record<string, unknown>
}

export class ApiError extends Error {
  status: number
  code: string
  requestId: string | null
  details: Record<string, unknown>
  data?: unknown

  constructor(
    message: string,
    status: number,
    payload?: LicensingErrorPayload | unknown
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = payload

    const typed =
      payload && typeof payload === "object"
        ? (payload as LicensingErrorPayload)
        : undefined
    this.code =
      typeof typed?.code === "string" ? typed.code : "LICENSING_UNKNOWN_ERROR"
    this.requestId =
      typeof typed?.request_id === "string" ? typed.request_id : null
    this.details =
      typed?.details && typeof typed.details === "object" ? typed.details : {}
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function getValidationErrors(
  error: unknown
): LicensingValidationErrorItem[] {
  if (!isApiError(error)) {
    return []
  }
  const raw = error.details.errors
  if (!Array.isArray(raw)) {
    return []
  }
  return raw.filter(
    (item): item is LicensingValidationErrorItem =>
      Boolean(item) &&
      typeof item === "object" &&
      Array.isArray((item as LicensingValidationErrorItem).loc) &&
      typeof (item as LicensingValidationErrorItem).msg === "string"
  )
}

/** Map backend 422 validation errors onto matching react-hook-form fields and focus the first one. */
export function applyFormApiErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  allowedFields?: readonly Path<TFieldValues>[],
  fieldMap?: Record<string, Path<TFieldValues>>
): void {
  const fieldErrors = getValidationErrors(error)
  let focused = false

  for (const item of fieldErrors) {
    const locWithoutBody = item.loc[0] === "body" ? item.loc.slice(1) : item.loc
    const dottedPath = locWithoutBody.map(String).join(".")
    const lastSegment = locWithoutBody[locWithoutBody.length - 1]

    const mappedField =
      fieldMap?.[dottedPath] ??
      (typeof lastSegment === "string"
        ? (fieldMap?.[lastSegment] ?? (lastSegment as Path<TFieldValues>))
        : undefined)

    if (!mappedField) {
      continue
    }
    if (allowedFields && !allowedFields.includes(mappedField)) {
      continue
    }
    setError(
      mappedField,
      { message: item.msg },
      { shouldFocus: !focused }
    )
    focused = true
  }
}
