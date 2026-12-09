import { issuedLicences } from "@/temp/data"
import { issuedLicenceColumns } from "../components/columns/issued-licence-columns"
import { DataTable } from "../components/shared/data-table"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { Button } from "@/components/ui/button"
import {
  ArrowCounterClockwiseIcon,
  HandDepositIcon,
  PlusIcon,
} from "@phosphor-icons/react"
import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { IssuedLicenceForm } from "../components/form/issued-licence-form"

export function IssuedLicencesPage() {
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
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Issued Licences"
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
              <PlusIcon /> Issue Licence
            </Button>
          </IssuedLicenceForm>
        </div>
      </div>
      <DataTable
        columns={issuedLicenceColumns}
        data={(issuedLicences || []).map((i) => ({
          ...i,
          action: null,
        }))}
      />
    </PageWrapper>
  )
}
