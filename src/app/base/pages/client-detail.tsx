import { parseAsBoolean, useQueryState } from "nuqs"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PageWrapper } from "../components/shared/page-wrapper"
import { PageHeader } from "../components/shared/page-header"
import { Button } from "@/components/ui/button"
import {
  ArrowCounterClockwiseIcon,
  PencilSimpleIcon,
  UserIcon,
} from "@phosphor-icons/react"
import { useParams } from "react-router-dom"
import { ClientForm } from "../components/form/client-form"

export function ClientDetailPage() {
  const { id } = useParams<{
    id: string
  }>()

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
      label: "Clients",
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
          title={`Clients - ${id}`}
          description="Manage your clients and their licensing accounts."
          icon={<UserIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <ClientForm open={showFormSheet} onOpenChange={setShowFormSheet}>
            <Button size="sm">
              <PencilSimpleIcon /> Edit
            </Button>
          </ClientForm>
        </div>
      </div>
    </PageWrapper>
  )
}
