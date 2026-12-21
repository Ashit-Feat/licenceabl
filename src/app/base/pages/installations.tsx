import { useMemo, useState } from "react"
import {
  InstallationDetailDialog,
  RegisterInstallationDialog,
  RetireInstallationDialog,
} from "@/app/base/components/form/installation-dialogs"
import { useCustomers } from "@/app/base/hook/use-customer"
import { useInstallations } from "@/app/base/hook/use-installation"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
import { useAuth } from "@/app/auth/hook/use-auth"
import type { InstallationResponse } from "@/app/base/types/installation-types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  DotsThreeIcon,
  EyeIcon,
  HardDrivesIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ProhibitIcon,
} from "@phosphor-icons/react"

export default function InstallationsPage() {
  useSetBreadcrumb([{ label: "Installations" }])

  const { hasPermission } = useAuth()
  const canManage = hasPermission(LICENSING_PERMISSION.INSTALLATIONS_MANAGE)
  const canManageCredentials = hasPermission(
    LICENSING_PERMISSION.ACTIVATION_CREDENTIALS_MANAGE
  )

  const [customerFilter, setCustomerFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [registerOpen, setRegisterOpen] = useState(false)
  const [detailTarget, setDetailTarget] = useState<InstallationResponse | null>(
    null
  )
  const [retireTarget, setRetireTarget] = useState<InstallationResponse | null>(
    null
  )

  const { data: customersData } = useCustomers({ limit: 100 })
  const customers = customersData?.items ?? []

  const customerNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of customers) {
      map.set(c.id, c.display_name)
    }
    return map
  }, [customers])

  const { data: installations = [], isLoading } = useInstallations(
    customerFilter !== "all" ? { customer_id: customerFilter } : {}
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return installations
    return installations.filter(
      (item) =>
        item.installation_name.toLowerCase().includes(q) ||
        item.installation_uid.toLowerCase().includes(q) ||
        item.environment.toLowerCase().includes(q)
    )
  }, [installations, search])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
            <HardDrivesIcon className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Installations
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage on-premises & offline Agentabl deployments, activation
              credentials, and authorizations.
            </p>
          </div>
        </div>

        {canManage && (
          <Button onClick={() => setRegisterOpen(true)}>
            <PlusIcon className="mr-1.5 size-4" />
            Register Installation
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, UID, environment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={customerFilter} onValueChange={setCustomerFilter}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="All Customers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Customers</SelectItem>
            {customers.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.display_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Installation</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Environment</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  Loading installations...
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No installations found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="font-medium">{item.installation_name}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {item.installation_uid}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {customerNameById.get(item.customer_id) ??
                      item.customer_id.slice(0, 8)}
                  </TableCell>
                  <TableCell className="text-sm">{item.environment}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {item.connectivity_mode}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.registration_status === "active"
                          ? "default"
                          : "secondary"
                      }
                      className="capitalize"
                    >
                      {item.registration_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {canManage && item.registration_status !== "retired" ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            title="Actions"
                          >
                            <DotsThreeIcon className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-56 whitespace-nowrap"
                        >
                          <DropdownMenuItem
                            onClick={() => setDetailTarget(item)}
                          >
                            <EyeIcon className="mr-2 size-4" />
                            Details & Authorizations
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setRetireTarget(item)}
                          >
                            <ProhibitIcon className="mr-2 size-4" />
                            Retire Installation
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        title="View details & authorizations"
                        onClick={() => setDetailTarget(item)}
                      >
                        <EyeIcon className="size-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <RegisterInstallationDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
      />

      <InstallationDetailDialog
        installation={detailTarget}
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null)
        }}
        canManageCredentials={canManageCredentials}
      />

      <RetireInstallationDialog
        installation={retireTarget}
        open={Boolean(retireTarget)}
        onOpenChange={(open) => {
          if (!open) setRetireTarget(null)
        }}
      />
    </div>
  )
}
