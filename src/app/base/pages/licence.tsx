import { Button } from "@/components/ui/button"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PlusIcon } from "@phosphor-icons/react"
import { DataTable } from "../components/shared/data-table"
import { LicenceColumns } from "../components/columns/licence-columns"
import { licences } from "@/temp/data"

export function LicencePage() {
  useSetBreadcrumb([
    {
      label: "Dashboard",
      href: BASE_ROUTE.base,
    },
    {
      label: "Licence",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Licences"
          description="Generate, track, and manage all issued licence"
        />
        <Button size="sm">
          <PlusIcon /> Licence
        </Button>
      </div>
      <DataTable
        columns={LicenceColumns}
        data={(licences || []).map((l) => ({
          ...l,
          action: null,
        }))}
      />
    </PageWrapper>
  )
}
