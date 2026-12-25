import { Fragment, useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import { BASE_ROUTE } from "@/app/base/const/route"
import {
  useCreatePlan,
  usePlans,
  usePlanVersions,
  useRetirePlan,
} from "@/app/base/hook/use-license"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
import type { PlanSummary } from "@/app/base/types/license-types"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { PaginationControls } from "@/components/shared/pagination-controls"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { applyFormApiErrors } from "@/lib/api-error"
import { LICENSING_PERMISSION } from "@/lib/permissions"
import {
  CaretDownIcon,
  CaretRightIcon,
  DotsThreeIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PackageIcon,
  PlusIcon,
  ProhibitIcon,
} from "@phosphor-icons/react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"

const PAGE_SIZE = 20

function PlanVersionsSubRow({
  planId,
  onOpenPlan,
}: {
  planId: string
  onOpenPlan: () => void
}) {
  const { data: versions = [], isLoading } = usePlanVersions(planId)
  const sorted = [...versions].sort(
    (a, b) => b.version_number - a.version_number
  )

  return (
    <TableRow className="bg-muted/20 hover:bg-muted/20">
      <TableCell colSpan={5} className="p-3 pl-10">
        {isLoading ? (
          <p className="text-xs text-muted-foreground">Loading versions...</p>
        ) : sorted.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No published versions yet.
          </p>
        ) : (
          <div className="space-y-1.5">
            {sorted.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/50 bg-card px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="font-mono">
                    v{v.version_number}
                  </Badge>
                  {v.snapshot && (
                    <>
                      <span className="text-muted-foreground">
                        {v.snapshot.default_validity_days}d validity ·{" "}
                        {v.snapshot.default_grace_days}d grace
                      </span>
                      <span className="text-muted-foreground">
                        ·{" "}
                        {v.snapshot.supported_deployments
                          .map((d) => d.replace("_", "-"))
                          .join(", ")}
                      </span>
                      <span className="text-muted-foreground">
                        ·{" "}
                        {v.snapshot.permitted_connectivity_modes
                          .map((m) => m.replace("_", "-"))
                          .join(", ")}
                      </span>
                    </>
                  )}
                  {v.change_summary && (
                    <span className="text-foreground/80">
                      — {v.change_summary}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span>{new Date(v.published_at).toLocaleDateString()}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-xs"
                    onClick={onOpenPlan}
                  >
                    Open
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </TableCell>
    </TableRow>
  )
}

export default function PlansPage() {
  useSetBreadcrumb([{ label: "Plans" }])

  const navigate = useNavigate()
  const { hasPermission } = useAuth()
  const canCreate = hasPermission(LICENSING_PERMISSION.PLANS_CREATE)

  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [retireTarget, setRetireTarget] = useState<PlanSummary | null>(null)
  const [expandedPlanIds, setExpandedPlanIds] = useState<Record<string, boolean>>(
    {}
  )

  const toggleExpand = (planId: string) => {
    setExpandedPlanIds((prev) => ({ ...prev, [planId]: !prev[planId] }))
  }
  const canRetire = hasPermission(LICENSING_PERMISSION.PLANS_RETIRE)

  const { data: plansData, isLoading } = usePlans({
    search: search.trim() || undefined,
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  })
  const plans = plansData?.items ?? []
  const total = plansData?.total ?? 0

  const createPlan = useCreatePlan()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<{ code: string; name: string; description: string }>({
    defaultValues: { code: "", name: "", description: "" },
  })

  const onSubmit = (values: {
    code: string
    name: string
    description: string
  }) => {
    createPlan.mutate(
      {
        code: values.code.trim().toLowerCase(),
        name: values.name.trim(),
        description: values.description.trim() || null,
      },
      {
        onSuccess: (created) => {
          reset()
          setCreateOpen(false)
          if (created && typeof created === "object" && "id" in created) {
            navigate(BASE_ROUTE.planDetail((created as PlanSummary).id))
          }
        },
        onError: (err) => {
          applyFormApiErrors(err, setError)
        },
      }
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
            <PackageIcon className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Plans</h1>
            <p className="text-sm text-muted-foreground">
              Reusable Agentabl licensing plans and entitlement templates.
            </p>
          </div>
        </div>

        {canCreate && (
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="mr-1.5 size-4" />
            Create Plan
          </Button>
        )}
      </div>

      <div className="relative max-w-xs">
        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search plans..."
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
              <TableHead>Plan</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Published Versions</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  Loading plans...
                </TableCell>
              </TableRow>
            ) : plans.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No plans found.
                </TableCell>
              </TableRow>
            ) : (
              plans.map((p) => {
                const versionCount = Math.max(0, p.next_version_number - 1)
                const isExpanded = Boolean(expandedPlanIds[p.id])
                return (
                  <Fragment key={p.id}>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-1.5">
                          {versionCount > 0 ? (
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              className="size-6"
                              title={
                                isExpanded
                                  ? "Hide versions"
                                  : "Show all versions"
                              }
                              onClick={() => toggleExpand(p.id)}
                            >
                              {isExpanded ? (
                                <CaretDownIcon className="size-3.5" />
                              ) : (
                                <CaretRightIcon className="size-3.5" />
                              )}
                            </Button>
                          ) : (
                            <span className="inline-block w-6" />
                          )}
                          <span>{p.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {p.code}
                      </TableCell>
                      <TableCell>
                        {versionCount === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            None
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1">
                            {Array.from(
                              { length: versionCount },
                              (_, idx) => versionCount - idx
                            ).map((ver) => (
                              <Badge
                                key={ver}
                                variant={
                                  ver === versionCount ? "secondary" : "outline"
                                }
                                className="cursor-pointer font-mono text-[11px]"
                                onClick={() => toggleExpand(p.id)}
                              >
                                v{ver}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className="capitalize">{p.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {canRetire && p.status !== "retired" ? (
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
                              className="w-52 whitespace-nowrap"
                            >
                              <DropdownMenuItem
                                onClick={() =>
                                  navigate(BASE_ROUTE.planDetail(p.id))
                                }
                              >
                                <EyeIcon className="mr-2 size-4" />
                                Configure & Versions
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setRetireTarget(p)}
                              >
                                <ProhibitIcon className="mr-2 size-4" />
                                Retire Plan
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            title="Configure & versions"
                            onClick={() =>
                              navigate(BASE_ROUTE.planDetail(p.id))
                            }
                          >
                            <EyeIcon className="size-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                    {isExpanded && versionCount > 0 && (
                      <PlanVersionsSubRow
                        planId={p.id}
                        onOpenPlan={() => navigate(BASE_ROUTE.planDetail(p.id))}
                      />
                    )}
                  </Fragment>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <PaginationControls
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        itemCount={plans.length}
        isLoading={isLoading}
        onPageChange={setPage}
        noun="plans"
      />

      <Dialog
        open={createOpen}
        onOpenChange={(next) => {
          if (!next) reset()
          setCreateOpen(next)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Plan</DialogTitle>
            <DialogDescription>
              Create a licensing plan identity, then configure its entitlements
              and publish a version.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormErrorAlert message={errors.root?.message} />

            <div className="space-y-1.5">
              <Label htmlFor="plan-name">Plan Name *</Label>
              <Input
                id="plan-name"
                placeholder="e.g. Enterprise"
                {...register("name", { required: "Plan name is required" })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="plan-code">Plan Code *</Label>
              <Input
                id="plan-code"
                placeholder="e.g. enterprise"
                {...register("code", {
                  required: "Plan code is required",
                  pattern: {
                    value: /^[a-z][a-z0-9_-]{1,63}$/,
                    message:
                      "Lowercase letters, numbers, '-' or '_' only (start with a-z)",
                  },
                })}
              />
              {errors.code && (
                <p className="text-xs text-destructive">
                  {errors.code.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="plan-desc">Description</Label>
              <Textarea
                id="plan-desc"
                rows={3}
                placeholder="Optional plan description..."
                {...register("description")}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createPlan.isPending}>
                {createPlan.isPending ? "Creating..." : "Create & Configure"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <RetirePlanDialog
        plan={retireTarget}
        open={Boolean(retireTarget)}
        onOpenChange={(open) => {
          if (!open) setRetireTarget(null)
        }}
      />
    </div>
  )
}

function RetirePlanDialog({
  plan,
  open,
  onOpenChange,
}: {
  plan: PlanSummary | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const retirePlan = useRetirePlan(plan?.id ?? "")
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<{ reason: string }>({
    defaultValues: { reason: "" },
  })

  const onSubmit = (values: { reason: string }) => {
    if (!plan) return
    retirePlan.mutate(
      { revision: plan.revision, reason: values.reason.trim() },
      {
        onSuccess: () => {
          reset()
          onOpenChange(false)
        },
        onError: (err) => {
          applyFormApiErrors(err, setError)
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Retire Plan</DialogTitle>
          <DialogDescription>
            Retire{" "}
            <span className="font-medium text-foreground">{plan?.name}</span>.
            Retired plans cannot be used for new licenses, while existing
            published versions remain auditable.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorAlert message={errors.root?.message} />

          <div className="space-y-1.5">
            <Label htmlFor="retire-plan-reason">Retirement Reason *</Label>
            <Textarea
              id="retire-plan-reason"
              rows={3}
              placeholder="e.g. Superseded by 2026 Enterprise tier"
              {...register("reason", {
                required: "Reason is required",
                minLength: { value: 3, message: "Minimum 3 characters" },
              })}
            />
            {errors.reason && (
              <p className="text-xs text-destructive">
                {errors.reason.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={retirePlan.isPending}
            >
              {retirePlan.isPending ? "Retiring..." : "Retire Plan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
