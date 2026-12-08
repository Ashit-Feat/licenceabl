import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function ProductPage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    {
      label: "Product",
    },
  ])

  return (
    <PageWrapper>
      <PageHeader
        title="Products"
        description="Manage the software and services available for licensing."
      />
    </PageWrapper>
  )
}
