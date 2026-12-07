import { useContext } from "react"
import { BreadcrumbContext } from "../context/breadcrumb-context"

export function useBreadcrumb() {
  const context = useContext(BreadcrumbContext)

  if (!context) {
    throw new Error("useBreadcrumb must be used inside BreadcrumbProvider")
  }

  return context
}
