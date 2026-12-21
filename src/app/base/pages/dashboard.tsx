import { useAuth } from "@/app/auth/hook/use-auth"
import { BASE_ROUTE } from "@/app/base/const/route"
import { useCustomers } from "@/app/base/hook/use-customer"
import { useInstallations } from "@/app/base/hook/use-installation"
import { useLicenses, usePlans } from "@/app/base/hook/use-license"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { LICENSING_PERMISSION } from "@/lib/permissions"
import {
  ArrowCounterClockwiseIcon,
  CertificateIcon,
  HardDrivesIcon,
  LayoutIcon,
  PackageIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { useQueryClient } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function DashboardPage() {
  useSetBreadcrumb([{ label: "Dashboard" }])

  const qc = useQueryClient()
  const { hasPermission } = useAuth()

  const canReadCustomers = hasPermission(LICENSING_PERMISSION.CUSTOMERS_READ)
  const canReadPlans = hasPermission(LICENSING_PERMISSION.PLANS_READ)
  const canReadLicenses = hasPermission(LICENSING_PERMISSION.LICENSES_READ)
  const canReadInstallations = hasPermission(
    LICENSING_PERMISSION.INSTALLATIONS_READ
  )

  const { data: customersData } = useCustomers(
    canReadCustomers ? { limit: 1 } : {}
  )
  const { data: plansData } = usePlans(canReadPlans ? { limit: 1 } : {})
  const { data: licensesData, isLoading: loadingLicenses } = useLicenses(
    canReadLicenses ? { limit: 6 } : {}
  )
  const { data: installations = [] } = useInstallations({})

  const handleRefresh = () => {
    qc.invalidateQueries({ queryKey: ["customers"] })
    qc.invalidateQueries({ queryKey: ["plans"] })
    qc.invalidateQueries({ queryKey: ["licenses"] })
    qc.invalidateQueries({ queryKey: ["installations"] })
  }

  const cards = [
    {
      label: "Customers",
      value: canReadCustomers ? (customersData?.total ?? 0) : "—",
      href: BASE_ROUTE.client,
      icon: UsersIcon,
    },
    {
      label: "Plans",
      value: canReadPlans ? (plansData?.total ?? 0) : "—",
      href: BASE_ROUTE.plans,
      icon: PackageIcon,
    },
    {
      label: "Licenses",
      value: canReadLicenses ? (licensesData?.total ?? 0) : "—",
      href: BASE_ROUTE.licence,
      icon: CertificateIcon,
    },
    {
      label: "Installations",
      value: canReadInstallations ? installations.length : "—",
      href: BASE_ROUTE.installations,
      icon: HardDrivesIcon,
    },
  ]

  const recentLicenses = licensesData?.items ?? []

  return (
    <PageWrapper>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Dashboard"
          description="Overview of your Agentabl licensing control plane"
          icon={<LayoutIcon />}
        />
        <Button
          variant="outline"
          size="icon-sm"
          title="Refresh metrics"
          onClick={handleRefresh}
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.href}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border/60 bg-sidebar p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </span>
                <Icon className="size-5 text-primary" />
              </div>
              <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {card.value}
              </span>
            </Link>
          )
        })}
      </div>

      {canReadLicenses && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PageHeader
              title="Recent Licenses"
              description="Latest commercial licenses created or issued"
            />
            <Button asChild size="sm" variant="outline">
              <Link to={BASE_ROUTE.licence}>View All</Link>
            </Button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>License</TableHead>
                  <TableHead>Deployment</TableHead>
                  <TableHead>Revision</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingLicenses ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      Loading recent licenses...
                    </TableCell>
                  </TableRow>
                ) : recentLicenses.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No licenses created yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentLicenses.map((lic) => (
                    <TableRow key={lic.id}>
                      <TableCell>
                        <div className="font-medium">{lic.name}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {lic.license_number}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {lic.deployment_type.replace("_", "-")}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {lic.next_revision_number > 1
                          ? `v${lic.next_revision_number - 1}`
                          : "Draft"}
                      </TableCell>
                      <TableCell>
                        <Badge className="capitalize">
                          {lic.administrative_status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
