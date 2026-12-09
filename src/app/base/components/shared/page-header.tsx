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
    <div className="flex w-full items-start justify-between gap-6">
      <div className="flex items-center gap-2">
        {icon && (
          <div className="items-center justify-center rounded-lg bg-muted p-2">
            <div className="text-xl opacity-80 sm:text-2xl">{icon}</div>
          </div>
        )}
        <div className="flex flex-col">
          <h3
            className="line-clamp-1 text-base font-medium sm:text-lg"
            title={title}
          >
            {title}
          </h3>
          {description && (
            <span
              title={description}
              className="line-clamp-1 text-xs text-muted-foreground sm:text-sm"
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
