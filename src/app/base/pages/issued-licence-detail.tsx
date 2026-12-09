import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PageWrapper } from "../components/shared/page-wrapper"
import { PageHeader } from "../components/shared/page-header"
import { Button } from "@/components/ui/button"
import {
  ArrowCounterClockwiseIcon,
  HandDepositIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react"
import { useParams } from "react-router-dom"
import { IssuedLicenceForm } from "../components/form/issued-licence-form"

export function IssuedLicenceDetailPage() {
  const { id } = useParams<{
    id: string
  }>()

  const [showFormSheet, setShowFormSheet] = useQueryState(
    URL_QUERY_KEY.issueLicenceFormSheet,
    parseAsBoolean.withDefault(false)
  )

  useSetBreadcrumb([
    {
      label: "Dashboard",
      href: BASE_ROUTE.base,
    },
    {
      label: "Issued Licences",
      href: BASE_ROUTE.issuedLicences,
    },
    {
      label: id || "",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title={`Issued Licences - ${id}`}
          description="View and manage all licence assigned to your clients."
          icon={<HandDepositIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <IssuedLicenceForm
            open={showFormSheet}
            onOpenChange={setShowFormSheet}
          >
            <Button size="sm">
              <PencilSimpleIcon /> Edit
            </Button>
          </IssuedLicenceForm>
        </div>
      </div>
    </PageWrapper>
  )
}
