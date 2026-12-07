import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function ClientPage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    {
      label: "Client",
    },
  ])

  return <div>Client</div>
}
