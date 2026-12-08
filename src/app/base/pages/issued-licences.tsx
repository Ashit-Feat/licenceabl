import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { Button } from "@/components/ui/button"
import { PlusIcon } from "@phosphor-icons/react"

export function IssuedLicencesPage() {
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
        />
        <Button size="sm">
          <PlusIcon /> Issue Licence
        </Button>
      </div>
    </PageWrapper>
  )
}
