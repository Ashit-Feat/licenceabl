import { useMemo, useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import {
  CreateLicenseDialog,
  LicenseDetailDialog,
} from "@/app/base/components/form/license-dialogs"
import { useCustomers } from "@/app/base/hook/use-customer"
import { useLicenses } from "@/app/base/hook/use-license"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
import { PaginationControls } from "@/components/shared/pagination-controls"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  CertificateIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PlusIcon,
} from "@phosphor-icons/react"

const PAGE_SIZE = 20

export default function LicensesPage() {
  useSetBreadcrumb([{ label: "Licenses" }])

  const { hasPermission } = useAuth()
  const canCreate = hasPermission(LICENSING_PERMISSION.LICENSES_CREATE)

  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [detailLicenseId, setDetailLicenseId] = useState<string | null>(null)

  const { data: customersData } = useCustomers({ limit: 100 })
  const customerNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of customersData?.items ?? []) {
      map.set(c.id, c.display_name)
    }
    return map
  }, [customersData])

  const { data: licensesData, isLoading } = useLicenses({
    search: search.trim() || undefined,
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  })
  const licenses = licensesData?.items ?? []
  const total = licensesData?.total ?? 0
  const detailTarget =
    licenses.find((l) => l.id === detailLicenseId) ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
            <CertificateIcon className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Licenses</h1>
            <p className="text-sm text-muted-foreground">
              Create, issue, and manage commercial Agentabl licenses and signed
              JWS artifacts.
            </p>
          </div>
        </div>

        {canCreate && (
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="mr-1.5 size-4" />
            Create License
          </Button>
        )}
      </div>

      <div className="relative max-w-xs">
        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search licenses..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(0)
          }}
          className="pl-9"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>License</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Deployment</TableHead>
              <TableHead>Revision</TableHead>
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
                  Loading licenses...
                </TableCell>
              </TableRow>
            ) : licenses.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No licenses found.
                </TableCell>
              </TableRow>
            ) : (
              licenses.map((lic) => (
                <TableRow key={lic.id}>
                  <TableCell>
                    <div className="font-medium">{lic.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {lic.license_number}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {customerNameById.get(lic.customer_id) ??
                      lic.customer_id.slice(0, 8)}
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
                  <TableCell className="text-right">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      title="View revisions & signed artifacts"
                      onClick={() => setDetailLicenseId(lic.id)}
                    >
                      <EyeIcon className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PaginationControls
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        itemCount={licenses.length}
        isLoading={isLoading}
        onPageChange={setPage}
        noun="licenses"
      />

      <CreateLicenseDialog open={createOpen} onOpenChange={setCreateOpen} />
      <LicenseDetailDialog
        license={detailTarget}
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailLicenseId(null)
        }}
      />
    </div>
  )
}
