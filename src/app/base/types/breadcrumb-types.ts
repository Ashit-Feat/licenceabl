export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbContextType {
  breadcrumbs: BreadcrumbItem[]
  setBreadcrumbs: (items: BreadcrumbItem[]) => void
}
