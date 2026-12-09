import { Button } from "@/components/ui/button"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import {
  ArrowCounterClockwiseIcon,
  PlusIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import { DataTable } from "../components/shared/data-table"
import { ProductColumns } from "../components/columns/product-columns"
import { products } from "@/temp/data"
import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { ProductForm } from "../components/form/product-form"

export function ProductPage() {
  const [showFormSheet, setShowFormSheet] = useQueryState(
    URL_QUERY_KEY.productFormSheet,
    parseAsBoolean.withDefault(false)
  )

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
          icon={<SquaresFourIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <ProductForm open={showFormSheet} onOpenChange={setShowFormSheet}>
            <Button size="sm">
              <PlusIcon /> Product
            </Button>
          </ProductForm>
        </div>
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
