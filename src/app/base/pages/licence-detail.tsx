import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PageWrapper } from "../components/shared/page-wrapper"
import { PageHeader } from "../components/shared/page-header"
import { Button } from "@/components/ui/button"
import {
  ArrowCounterClockwiseIcon,
  CreditCardIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react"
import { useParams } from "react-router-dom"
import { LicenceForm } from "../components/form/licence-form"

export function LicenceDetailPage() {
  const { id } = useParams<{
    id: string
  }>()

  const [showFormSheet, setShowFormSheet] = useQueryState(
    URL_QUERY_KEY.licenceFormSheet,
    parseAsBoolean.withDefault(false)
  )

  useSetBreadcrumb([
    {
      label: "Dashboard",
      href: BASE_ROUTE.base,
    },
    {
      label: "Licenses",
      href: BASE_ROUTE.licenses,
    },
    {
      label: id || "",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title={`Licenses - ${id}`}
          description="Generate, track, and manage all issued licenses."
          icon={<CreditCardIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <LicenceForm open={showFormSheet} onOpenChange={setShowFormSheet}>
            <Button size="sm">
              <PencilSimpleIcon /> Edit
            </Button>
          </LicenceForm>
        </div>
      </div>
    </PageWrapper>
  )
}
