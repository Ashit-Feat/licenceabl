import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function ModulePlaceholderPage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  useSetBreadcrumb([{ label: "Dashboard", href: BASE_ROUTE.base }, { label: title }])

  return (
    <PageWrapper>
      <PageHeader title={title} description={description} />
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        This licensing module will be wired to its backend API in the next
        integration step.
      </div>
    </PageWrapper>
  )
}
