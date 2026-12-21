import { useState } from "react"
import { auditEndpoint } from "@/app/base/const/endpoint"
import { auditQueryKey } from "@/app/base/const/query-key"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
import { PaginationControls } from "@/components/shared/pagination-controls"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { apiRequest, type QueryParams } from "@/lib/api-client"
import {
  ClockCounterClockwiseIcon,
  EyeIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react"
import { useQuery } from "@tanstack/react-query"

interface AuditEventItem {
  id: string
  occurred_at: string
  actor_issuer: string
  actor_subject: string
  actor_name: string | null
  actor_email: string | null
  action: string
  outcome: string
  request_id: string
  target_reference: string | null
  target_display: string | null
  configuration_digest: string | null
  metadata: Record<string, unknown>
}

interface AuditEventListResponse {
  items: AuditEventItem[]
  total: number
  limit: number
  offset: number
}

const PAGE_SIZE = 20

function formatActionLabel(action: string): string {
  return action
    .replace(/[._]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function AuditPage() {
  useSetBreadcrumb([{ label: "Audit Logs" }])

  const [search, setSearch] = useState("")
  const [outcome, setOutcome] = useState<string>("all")
  const [page, setPage] = useState(0)
  const [detailTarget, setDetailTarget] = useState<AuditEventItem | null>(null)

  const offset = page * PAGE_SIZE

  const { data, isLoading } = useQuery({
    queryKey: auditQueryKey.list({
      search: search.trim() || undefined,
      outcome: outcome === "all" ? undefined : outcome,
      limit: PAGE_SIZE,
      offset,
    }),
    queryFn: () =>
      apiRequest<AuditEventListResponse>({
        endpoint: auditEndpoint.list,
        method: "GET",
        params: {
          limit: PAGE_SIZE,
          offset,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(outcome !== "all" ? { outcome } : {}),
        } as QueryParams,
      }),
  })

  const items = data?.items ?? []
  const total = data?.total ?? 0

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
          <ClockCounterClockwiseIcon className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">
            Immutable security and licensing administration audit trail.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search action, actor ID, target..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="pl-9"
          />
        </div>

        <Select
          value={outcome}
          onValueChange={(val) => {
            setOutcome(val)
            setPage(0)
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All Outcomes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Outcomes</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="failure">Failure</SelectItem>
            <SelectItem value="denied">Denied</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Outcome</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Target</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  Loading audit logs...
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No audit logs found.
                </TableCell>
              </TableRow>
            ) : (
              items.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {new Date(log.occurred_at).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-medium">
                      {formatActionLabel(log.action)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.outcome === "success" ? "default" : "destructive"
                      }
                      className="capitalize"
                    >
                      {log.outcome}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {log.actor_name ? (
                      <div>
                        <div className="text-sm font-medium">
                          {log.actor_name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {log.actor_email}
                        </div>
                      </div>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground">
                        {log.actor_subject}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {log.target_display ?? "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      title="Inspect event details"
                      onClick={() => setDetailTarget(log)}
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
        itemCount={items.length}
        isLoading={isLoading}
        onPageChange={setPage}
        noun="events"
      />

      <Dialog
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {detailTarget ? formatActionLabel(detailTarget.action) : "Event"}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              {detailTarget?.action} ·{" "}
              {detailTarget
                ? new Date(detailTarget.occurred_at).toLocaleString()
                : ""}
            </DialogDescription>
          </DialogHeader>

          {detailTarget && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-2 rounded-lg border border-border/60 bg-muted/20 p-3 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Actor</p>
                  <p className="mt-0.5 font-medium">
                    {detailTarget.actor_name ?? detailTarget.actor_subject}
                  </p>
                  {detailTarget.actor_email && (
                    <p className="text-muted-foreground">
                      {detailTarget.actor_email}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-muted-foreground">Outcome</p>
                  <Badge
                    variant={
                      detailTarget.outcome === "success"
                        ? "default"
                        : "destructive"
                    }
                    className="mt-1 capitalize"
                  >
                    {detailTarget.outcome}
                  </Badge>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-muted-foreground">Target Reference</p>
                  <p className="mt-0.5 break-all font-mono">
                    {detailTarget.target_reference ?? "—"}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-muted-foreground">Request ID</p>
                  <p className="mt-0.5 break-all font-mono">
                    {detailTarget.request_id}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-medium">Metadata</p>
                <pre className="max-h-60 overflow-auto rounded-lg border border-border/60 bg-muted/30 p-3 font-mono text-[11px]">
                  {JSON.stringify(detailTarget.metadata ?? {}, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
