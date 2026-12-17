import { Suspense, type ReactNode } from "react"
import { Spinner } from "@/components/ui/spinner"

function DefaultFallback() {
  return (
    <div className="flex min-h-[200px] w-full items-center justify-center">
      <Spinner className="size-5 text-muted-foreground" />
    </div>
  )
}

export function LazyElement({
  children,
  fallback = <DefaultFallback />,
}: {
  children: ReactNode
  fallback?: ReactNode | null
}) {
  return <Suspense fallback={fallback}>{children}</Suspense>
}
