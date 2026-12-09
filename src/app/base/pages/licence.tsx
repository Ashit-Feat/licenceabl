import { Button } from "@/components/ui/button"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { CreditCardIcon, PlusIcon } from "@phosphor-icons/react"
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
      label: "Licence",
    },
  ])

  return (
    <PageWrapper>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Licences"
          description="Generate, track, and manage all issued licence"
          icon={<CreditCardIcon />}
        />
        <LicenceForm open={showFormSheet} onOpenChange={setShowFormSheet}>
          <Button size="sm">
            <PlusIcon /> Licence
          </Button>
        </LicenceForm>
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
