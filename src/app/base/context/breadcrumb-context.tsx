import { createContext } from "react"
import type { BreadcrumbContextType } from "../types/breadcrumb-types"

export const BreadcrumbContext = createContext<BreadcrumbContextType | null>(
  null
)
