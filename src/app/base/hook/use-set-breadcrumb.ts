import { useEffect } from "react"
import { useBreadcrumb } from "./use-breadcrumb"
import type { BreadcrumbItem } from "../types/breadcrumb-types"

export function useSetBreadcrumb(items: BreadcrumbItem[]) {
  const { breadcrumbs, setBreadcrumbs } = useBreadcrumb()

  useEffect(() => {
    const isSame = JSON.stringify(breadcrumbs) === JSON.stringify(items)
    if (!isSame) {
      setBreadcrumbs(items)
    }
  }, [items, breadcrumbs, setBreadcrumbs])
}
