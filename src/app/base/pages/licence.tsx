import { Button } from "@/components/ui/button"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import {
  ArrowCounterClockwiseIcon,
  CreditCardIcon,
  PlusIcon,
} from "@phosphor-icons/react"
import { DataTable } from "../components/shared/data-table"
import { LicenceColumns } from "../components/columns/licence-columns"
import { licences } from "@/temp/data"
import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { LicenceForm } from "../components/form/licence-form"

export function LicencePage() {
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
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Licenses"
          description="Generate, track, and manage all issued licenses."
          icon={<CreditCardIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <LicenceForm open={showFormSheet} onOpenChange={setShowFormSheet}>
            <Button size="sm">
              <PlusIcon /> License
            </Button>
          </LicenceForm>
        </div>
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
