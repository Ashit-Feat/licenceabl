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

  return (
    <div
      role="alert"
      className={cn(
        "rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive",
        className
      )}
    >
      {text}
    </div>
  )
}
