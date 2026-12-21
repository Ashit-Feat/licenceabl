import { useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import {
  useCreatePlan,
  useCreatePlanVersion,
  usePlans,
  usePublishPlanVersion,
} from "@/app/base/hook/use-license"
import type { PlanSummary } from "@/app/base/types/license-types"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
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
import { MagnifyingGlassIcon, PackageIcon, PlusIcon } from "@phosphor-icons/react"
import { useForm } from "react-hook-form"

const PAGE_SIZE = 20

export default function PlansPage() {
  useSetBreadcrumb([{ label: "Plans" }])

  const { hasPermission } = useAuth()
  const canCreate = hasPermission(LICENSING_PERMISSION.PLANS_CREATE)

  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [versionTarget, setVersionTarget] = useState<PlanSummary | null>(null)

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
        onSuccess: () => {
          reset()
          setCreateOpen(false)
        },
        onError: (err) => {
          applyFormApiErrors(err, setError)
        },
      }
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
            <PackageIcon className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Plans</h1>
            <p className="text-sm text-muted-foreground">
              Reusable Agentabl licensing plans for commercial licenses.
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
              <TableHead>Published Version</TableHead>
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
              plans.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {p.code}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {p.latest_published_version ?? "None"}
                  </TableCell>
                  <TableCell>
                    <Badge className="capitalize">{p.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {canCreate && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setVersionTarget(p)}
                      >
                        New & Publish Version
                      </Button>
                    )}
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
              Create a reusable licensing plan identity.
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
                {createPlan.isPending ? "Creating..." : "Create Plan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <CreatePlanVersionDialog
        plan={versionTarget}
        open={Boolean(versionTarget)}
        onOpenChange={(open) => {
          if (!open) setVersionTarget(null)
        }}
      />
    </div>
  )
}

function CreatePlanVersionDialog({
  plan,
  open,
  onOpenChange,
}: {
  plan: PlanSummary | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createVersion = useCreatePlanVersion(plan?.id ?? "")
  const publishVersion = usePublishPlanVersion(plan?.id ?? "")
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<{
    default_validity_days: number
    default_grace_days: number
    change_summary: string
  }>({
    defaultValues: {
      default_validity_days: 365,
      default_grace_days: 15,
      change_summary: "Initial published version",
    },
  })

  const isPending = createVersion.isPending || publishVersion.isPending

  const onSubmit = async (values: {
    default_validity_days: number
    default_grace_days: number
    change_summary: string
  }) => {
    if (!plan) return
    try {
      const created = await createVersion.mutateAsync({
        change_summary: values.change_summary.trim() || null,
        configuration: {
          supported_deployments: ["on_premises", "saas", "hybrid"],
          permitted_connectivity_modes: ["connected", "offline"],
          default_validity_days: Number(values.default_validity_days) || 365,
          default_grace_days: Number(values.default_grace_days) || 15,
          default_max_installations: 1,
        },
      })
      await publishVersion.mutateAsync(created.version_number)
      reset()
      onOpenChange(false)
    } catch (err) {
      applyFormApiErrors(err, setError)
    }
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
          <DialogTitle>Create & Publish Version</DialogTitle>
          <DialogDescription>
            Create and publish a new version for{" "}
            <span className="font-medium text-foreground">{plan?.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorAlert message={errors.root?.message} />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="pv-validity">Validity (Days)</Label>
              <Input
                id="pv-validity"
                type="number"
                min={1}
                max={3650}
                {...register("default_validity_days", { required: true })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pv-grace">Grace (Days)</Label>
              <Input
                id="pv-grace"
                type="number"
                min={0}
                max={365}
                {...register("default_grace_days", { required: true })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pv-summary">Change Summary</Label>
            <Input
              id="pv-summary"
              placeholder="Initial published version"
              {...register("change_summary")}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Publishing..." : "Create & Publish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
