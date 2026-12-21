import { getValidationErrors } from "@/lib/api-error"
import { cn } from "cn"

interface FormErrorAlertProps {
  error?: { message?: string } | null
  message?: string | null
  className?: string
}

export function FormErrorAlert({
  error,
  message,
  className,
}: FormErrorAlertProps) {
  const text = message ?? error?.message
  if (!text) {
    return null
  }

  const validationItems = !message && error ? getValidationErrors(error) : []

  return (
    <div
      role="alert"
      className={cn(
        "rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive",
        className
      )}
    >
      <div>{text}</div>
      {validationItems.length > 0 && (
        <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs">
          {validationItems.map((item, idx) => {
            const loc = item.loc[0] === "body" ? item.loc.slice(1) : item.loc
            const fieldLabel = loc.join(".")
            return (
              <li key={`${fieldLabel}-${idx}`}>
                {fieldLabel ? (
                  <span className="font-mono">{fieldLabel}: </span>
                ) : null}
                {item.msg}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
