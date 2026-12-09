import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PageWrapper } from "../components/shared/page-wrapper"
import { PageHeader } from "../components/shared/page-header"
import { ProductForm } from "../components/form/product-form"
import { Button } from "@/components/ui/button"
import {
  ArrowCounterClockwiseIcon,
  PencilSimpleIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import { useParams } from "react-router-dom"

export function ProductDetailPage() {
  const { id } = useParams<{
    id: string
  }>()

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
      label: "Products",
      href: BASE_ROUTE.product,
    },
    {
      label: id || "",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title={`Products - ${id}`}
          description="Manage the software and services available for licensing."
          icon={<SquaresFourIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <ProductForm open={showFormSheet} onOpenChange={setShowFormSheet}>
            <Button size="sm">
              <PencilSimpleIcon /> Edit
            </Button>
          </ProductForm>
        </div>
      </div>
    </PageWrapper>
  )
}
