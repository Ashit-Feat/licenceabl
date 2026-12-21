import { useAuth } from "@/app/auth/hook/use-auth"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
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
  MagnifyingGlassIcon,
  PlusIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { CreateCustomerDialog } from "../components/form/customer-dialogs"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useCustomers } from "../hook/use-customer"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import {
  CUSTOMER_STATUSES,
  type CustomerStatus,
} from "../types/customer-types"

const PAGE_SIZE = 20

const STATUS_BADGE_VARIANT: Record<
  CustomerStatus,
  "default" | "secondary" | "outline"
> = {
  active: "default",
  draft: "outline",
  inactive: "secondary",
  archived: "secondary",
}

export function ClientPage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    { label: "Customers" },
  ])

  const navigate = useNavigate()
  const { hasPermission } = useAuth()
  const canCreate = hasPermission(LICENSING_PERMISSION.CUSTOMERS_CREATE)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "">("")
  const [includeArchived, setIncludeArchived] = useState(false)
  const [offset, setOffset] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)

  const customersQuery = useCustomers({
    search: search.trim() || undefined,
    status: statusFilter || undefined,
    include_archived: includeArchived,
    limit: PAGE_SIZE,
    offset,
  })

  const items = customersQuery.data?.items ?? []
  const total = customersQuery.data?.total ?? 0

  return (
    <PageWrapper>
      <PageHeader
        title="Customers"
        description="Manage commercial customer accounts, onboarding status, contacts, and agreements."
        icon={<UsersIcon />}
      >
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            title="Refresh"
            onClick={() => void customersQuery.refetch()}
          >
            <ArrowCounterClockwiseIcon />
          </Button>
          {canCreate && (
            <Button
              type="button"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <PlusIcon /> Customer
            </Button>
          )}
        </div>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setOffset(0)
              }}
              placeholder="Search name, number, domain..."
              className="pl-9"
            />
          </div>

          <Select
            value={statusFilter || "all"}
            onValueChange={(value) => {
              setStatusFilter(value === "all" ? "" : (value as CustomerStatus))
              setOffset(0)
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {CUSTOMER_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Checkbox
              checked={includeArchived}
              onCheckedChange={(checked) => {
                setIncludeArchived(Boolean(checked))
                setOffset(0)
              }}
            />
            Include archived
          </label>
        </div>

        <span className="text-xs text-muted-foreground">
          {total} total customer{total === 1 ? "" : "s"}
        </span>
      </div>

      <FormErrorAlert error={customersQuery.error} />

      {customersQuery.isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="size-6" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No commercial customers found matching the current filters.
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Number</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Domain / Country</TableHead>
                <TableHead className="text-right">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((customer) => (
                <TableRow
                  key={customer.id}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() => navigate(BASE_ROUTE.clientDetail(customer.id))}
                >
                  <TableCell>
                    <div className="font-medium">{customer.display_name}</div>
                    {customer.legal_name && (
                      <div className="text-xs text-muted-foreground">
                        {customer.legal_name}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {customer.customer_number}
                  </TableCell>
                  <TableCell className="text-xs">
                    {customer.customer_type}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE_VARIANT[customer.status]}>
                      {customer.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {customer.organization_domain ?? "—"}
                    {customer.country_code ? ` (${customer.country_code})` : ""}
                  </TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">
                    {new Date(customer.updated_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of{" "}
            {total}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={offset === 0}
              onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={offset + PAGE_SIZE >= total}
              onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {createOpen && (
        <CreateCustomerDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          onCreated={(created) =>
            navigate(BASE_ROUTE.clientDetail(created.id))
          }
        />
      )}
    </PageWrapper>
  )
}
