import type { ReactElement, ReactNode } from "react"

export function PageHeader({
  title,
  icon,
  description,
  children,
}: {
  title: string
  icon?: ReactElement
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="flex w-full flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-center gap-2">
        {icon && (
          <div className="shrink-0 items-center justify-center rounded-lg bg-muted p-2">
            <div className="text-xl opacity-80 sm:text-2xl">{icon}</div>
          </div>
        )}
        <div className="flex min-w-0 flex-col">
          <h3
            className="line-clamp-1 text-base font-medium sm:text-lg"
            title={title}
          >
            {title}
          </h3>
          {description && (
            <span
              title={description}
              className="line-clamp-2 text-xs text-muted-foreground sm:text-sm"
            >
              {description}
            </span>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}
