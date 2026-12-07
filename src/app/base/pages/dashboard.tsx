import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function DashboardPage() {
  useSetBreadcrumb([{ label: "Dashboard" }])

  return <div className="h-[200vh] w-[200vw] overflow-auto">Dashboard</div>
}
