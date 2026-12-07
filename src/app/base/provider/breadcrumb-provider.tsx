import { useState, type ReactNode } from "react"
import type { BreadcrumbItem } from "../types/breadcrumb-types"
import { BreadcrumbContext } from "../context/breadcrumb-context"

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([])

  return (
    <BreadcrumbContext.Provider value={{ breadcrumbs, setBreadcrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  )
}
