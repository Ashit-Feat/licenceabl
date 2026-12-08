import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function ClientPage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    {
      label: "Client",
    },
  ])

  return (
    <PageWrapper>
      <PageHeader
        title="Clients"
        description="Manage your clients and their licensing accounts."
      />
    </PageWrapper>
  )
}
