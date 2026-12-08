import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function DashboardPage() {
  useSetBreadcrumb([
    {
      label: "Dashboard",
    },
  ])

  return (
    <PageWrapper>
      <PageHeader
        title="Dashboard"
        description="Get an overview of your licensing activity"
      />
    </PageWrapper>
  )
}
