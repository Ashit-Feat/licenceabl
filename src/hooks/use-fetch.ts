import { apiRequest, type HttpMethod } from "@/lib/api-client"
import { useCallback } from "react"

interface UseFetchPropTypes {
  endpoint: string
  method: HttpMethod
  body?: unknown
  header?: Record<string, string>
  idempotencyKey?: string
  skipAuthInterceptor?: boolean
}

export function useFetch() {
  return useCallback(
    <TResponse = unknown>({
      endpoint,
      method,
      body,
      header,
      idempotencyKey,
      skipAuthInterceptor,
    }: UseFetchPropTypes) =>
      apiRequest<TResponse>({
        endpoint,
        method,
        body,
        headers: header,
        idempotencyKey,
        skipAuthInterceptor,
      }),
    []
  )
}
