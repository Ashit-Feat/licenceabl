import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function LicencePage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    {
      label: "Licence",
    },
  ])

  return (
    <PageWrapper>
      <PageHeader
        title="Licences"
        description="Generate, track, and manage all issued licence"
      />
    </PageWrapper>
  )
}
