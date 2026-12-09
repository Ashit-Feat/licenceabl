import { Suspense, type ReactNode } from "react"

export function LazyElement({
  children,
  fallback = null,
}: {
  children: ReactNode
  fallback?: ReactNode | null
}) {
  return <Suspense fallback={fallback}>{children}</Suspense>
}
