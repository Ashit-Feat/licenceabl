import { env } from "@/const/env"
import { ApiError } from "@/lib/utils"
import { useCallback } from "react"

interface useFetchPropTypes {
  endpoint: string
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  body?: unknown
  header?: Record<string, string>
}

let refreshPromise: Promise<boolean> | null = null

export function useFetch() {
  const cb = useCallback(
    async ({ endpoint, method, body, header }: useFetchPropTypes) => {
      const isFormData = body instanceof FormData
      const makeRequest = () => {
        const headers = new Headers(header)
        if (isFormData) {
          headers.delete("Content-Type")
        } else if (!headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json")
        }
        return fetch(`${env.apiUrl}${endpoint}`, {
          credentials: "include",
          method,
          headers,
          ...(body !== undefined && {
            body: isFormData ? body : JSON.stringify(body),
          }),
        })
      }
      let response = await makeRequest()
      if (response.status === 401 && endpoint !== env.refreshApiPath) {
        if (!refreshPromise) {
          refreshPromise = (async () => {
            try {
              const res = await fetch(`${env.apiUrl}${env.refreshApiPath}`, {
                method: "POST",
                credentials: "include",
              })
              return res.ok
            } catch {
              return false
            } finally {
              refreshPromise = null
            }
          })()
        }
        const refreshed = await refreshPromise

        if (refreshed) {
          response = await makeRequest()
        }
      }
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        throw new ApiError(
          data?.message ?? "Something went wrong",
          response.status,
          data
        )
      }
      return data
    },
    []
  )
  return cb
}
