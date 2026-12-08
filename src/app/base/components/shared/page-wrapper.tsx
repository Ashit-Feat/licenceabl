import { cn } from "cn"
import type { ReactNode } from "react"

export function PageWrapper({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={cn("flex flex-col gap-6", className)}>{children}</div>
}
