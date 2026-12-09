import { clients } from "@/temp/data"
import { ClientColumns } from "../components/columns/client-columns"
import { DataTable } from "../components/shared/data-table"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { Button } from "@/components/ui/button"
import {
  ArrowCounterClockwiseIcon,
  PlusIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { ClientForm } from "../components/form/client-form"

export function ClientPage() {
  const [showFormSheet, setShowFormSheet] = useQueryState(
    URL_QUERY_KEY.clientFormSheet,
    parseAsBoolean.withDefault(false)
  )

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
          icon={<UsersIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <ClientForm open={showFormSheet} onOpenChange={setShowFormSheet}>
            <Button size="sm">
              <PlusIcon /> Client
            </Button>
          </ClientForm>
        </div>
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
