import { clients } from "@/temp/data"
import { ClientColumns } from "../components/columns/client-columns"
import { DataTable } from "../components/shared/data-table"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { Button } from "@/components/ui/button"
import { PlusIcon } from "@phosphor-icons/react"

export function ClientPage() {
  useSetBreadcrumb([
    {
      label: "Dashboard",
      href: BASE_ROUTE.base,
    },
    {
      label: "Client",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Clients"
          description="Manage your clients and their licensing accounts."
        />
        <Button size="sm">
          <PlusIcon /> Client
        </Button>
      </div>
      <DataTable
        columns={ClientColumns}
        data={(clients || []).map((c) => ({
          ...c,
          action: null,
        }))}
      />
    </PageWrapper>
  )
}
