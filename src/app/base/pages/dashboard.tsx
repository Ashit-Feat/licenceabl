import { Button } from "@/components/ui/button"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { ArrowCounterClockwiseIcon, LayoutIcon } from "@phosphor-icons/react"
import { DashboardData, issuedLicences } from "@/temp/data"
import { DashboardCard } from "../components/shared/dashboard-card"
import { DataTable } from "../components/shared/data-table"
import { issuedLicenceColumns } from "../components/columns/issued-licence-columns"

export function DashboardPage() {
  useSetBreadcrumb([
    {
      label: "Dashboard",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Dashboard"
          description="Get an overview of your licensing activity"
          icon={<LayoutIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {DashboardData?.cards?.map((card) => (
          <DashboardCard key={card?.lable} data={card} />
        ))}
      </div>
      <PageHeader
        title="Recent issued"
        description="List of recently issued licences"
      />
      <DataTable
        columns={issuedLicenceColumns}
        data={(issuedLicences || []).slice(0, 6).map((i) => ({
          ...i,
          action: null,
        }))}
      />
    </PageWrapper>
  )
}
