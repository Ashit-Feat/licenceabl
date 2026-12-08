import { Button } from "@/components/ui/button"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PlusIcon } from "@phosphor-icons/react"
import { DataTable } from "../components/shared/data-table"
import { ProductColumns } from "../components/columns/product-columns"
import { products } from "@/temp/data"

export function ProductPage() {
  useSetBreadcrumb([
    {
      label: "Dashboard",
      href: BASE_ROUTE.base,
    },
    {
      label: "Product",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Products"
          description="Manage the software and services available for licensing."
        />
        <Button size="sm">
          <PlusIcon /> Product
        </Button>
      </div>
      <DataTable
        columns={ProductColumns}
        data={(products || []).map((p) => ({
          ...p,
          action: null,
        }))}
      />
    </PageWrapper>
  )
}
