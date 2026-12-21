import { useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import { useCustomers } from "@/app/base/hook/use-customer"
import {
  useCreateLicense,
  useDownloadSignedArtifact,
  useIssueLicenseDraft,
  useLicenseArtifacts,
  useLicenseDrafts,
  useLicenseRevisions,
  usePlans,
} from "@/app/base/hook/use-license"
import { LICENSING_PERMISSION } from "@/lib/permissions"
import type {
  DeploymentType,
  LicenseCategory,
  LicenseResponse,
} from "@/app/base/types/license-types"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { applyFormApiErrors } from "@/lib/api-error"
import { DownloadIcon } from "@phosphor-icons/react"
import { Controller, useForm } from "react-hook-form"

interface CreateLicenseFormValues {
  customer_id: string
  name: string
  deployment_type: DeploymentType
  plan_id: string
  plan_version_number: number
  license_category: LicenseCategory
  effective_from: string
  expires_at: string
  grace_days: number
  connected_lease_ttl_days: number
}

function toIsoDate(daysOffset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysOffset)
  return d.toISOString().slice(0, 10)
}

export function CreateLicenseDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createLicense = useCreateLicense()
  const { data: customersData } = useCustomers({ limit: 100 })
  const { data: plansData } = usePlans({ limit: 100 })
  const customers = customersData?.items ?? []
  const plans = plansData?.items ?? []

  const {
    register,
    control,
    setValue,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<CreateLicenseFormValues>({
    defaultValues: {
      customer_id: "",
      name: "",
      deployment_type: "on_premises",
      plan_id: "",
      plan_version_number: 1,
      license_category: "subscription",
      effective_from: toIsoDate(0),
      expires_at: toIsoDate(365),
      grace_days: 15,
      connected_lease_ttl_days: 7,
    },
  })

  const onSubmit = (values: CreateLicenseFormValues) => {
    createLicense.mutate(
      {
        body: {
          customer_id: values.customer_id,
          name: values.name.trim(),
          deployment_type: values.deployment_type,
          plan_id: values.plan_id,
          plan_version_number: Number(values.plan_version_number) || 1,
          configuration: {
            license_category: values.license_category,
            effective_from: `${values.effective_from}T00:00:00Z`,
            expires_at: `${values.expires_at}T23:59:59Z`,
            grace_days: Number(values.grace_days) || 15,
            connected_lease_ttl_days:
              Number(values.connected_lease_ttl_days) || 7,
            max_installations: 1,
            permitted_connectivity_modes: ["connected", "offline"],
          },
        },
        idempotencyKey: crypto.randomUUID(),
      },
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create License</DialogTitle>
          <DialogDescription>
            Create a commercial license identity and initial draft for a
            customer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorAlert message={errors.root?.message} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="lic-customer">Customer *</Label>
              <Controller
                control={control}
                name="customer_id"
                rules={{ required: "Customer is required" }}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="lic-customer" className="w-full">
                      <SelectValue placeholder="Select customer..." />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.display_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.customer_id && (
                <p className="text-xs text-destructive">
                  {errors.customer_id.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lic-plan">Plan *</Label>
              <Controller
                control={control}
                name="plan_id"
                rules={{ required: "Plan is required" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val)
                      const found = plans.find((p) => p.id === val)
                      if (found?.latest_published_version) {
                        setValue(
                          "plan_version_number",
                          found.latest_published_version
                        )
                      }
                    }}
                  >
                    <SelectTrigger id="lic-plan" className="w-full">
                      <SelectValue placeholder="Select plan..." />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.plan_id && (
                <p className="text-xs text-destructive">
                  {errors.plan_id.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="lic-name">License Name *</Label>
              <Input
                id="lic-name"
                placeholder="e.g. Acme Enterprise 2026"
                {...register("name", { required: "License name is required" })}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lic-deploy">Deployment Type *</Label>
              <Controller
                control={control}
                name="deployment_type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="lic-deploy" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="on_premises">On-Premises</SelectItem>
                      <SelectItem value="saas">SaaS</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="lic-cat">Category *</Label>
              <Controller
                control={control}
                name="license_category"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="lic-cat" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="subscription">Subscription</SelectItem>
                      <SelectItem value="perpetual">Perpetual</SelectItem>
                      <SelectItem value="evaluation">Evaluation</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lic-from">Effective From *</Label>
              <Input
                id="lic-from"
                type="date"
                {...register("effective_from", { required: true })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lic-expires">Expires At *</Label>
              <Input
                id="lic-expires"
                type="date"
                {...register("expires_at", { required: true })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createLicense.isPending}>
              {createLicense.isPending ? "Creating..." : "Create License"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function LicenseDetailDialog({
  license,
  open,
  onOpenChange,
}: {
  license: LicenseResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { hasPermission } = useAuth()
  const canIssue = hasPermission(LICENSING_PERMISSION.LICENSES_ISSUE)
  const [issueError, setIssueError] = useState<string | null>(null)

  const { data: drafts = [] } = useLicenseDrafts(
    open && license ? license.id : ""
  )
  const openDrafts = drafts.filter(
    (d) => d.status === "draft" || d.status === "editable"
  )
  const issueDraft = useIssueLicenseDraft(license?.id ?? "")

  const { data: revisions = [], isLoading: loadingRevs } = useLicenseRevisions(
    open && license ? license.id : ""
  )
  const { data: artifacts = [], isLoading: loadingArtifacts } =
    useLicenseArtifacts(open && license ? license.id : "")
  const downloadArtifact = useDownloadSignedArtifact()

  const handleIssueDraft = (draftId: string, draftRevision: number) => {
    if (!license) return
    setIssueError(null)
    issueDraft.mutate(
      {
        draftId,
        licenseRevision: license.revision,
        draftRevision,
        idempotencyKey: crypto.randomUUID(),
      },
      {
        onError: (err) => {
          setIssueError(
            err instanceof Error ? err.message : "Failed to issue license draft."
          )
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{license?.name ?? "License Details"}</DialogTitle>
          <DialogDescription className="font-mono text-xs">
            {license?.license_number} · {license?.id}
          </DialogDescription>
        </DialogHeader>

        {license && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border/60 bg-muted/20 p-3 text-xs sm:grid-cols-3">
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge className="mt-1 capitalize">{license.status}</Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Deployment</p>
                <p className="mt-1 font-medium capitalize">
                  {license.deployment_type.replace("_", "-")}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Current Revision</p>
                <p className="mt-1 font-mono font-medium">
                  {license.current_revision_number ?? "Draft"}
                </p>
              </div>
            </div>

            {openDrafts.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Pending Drafts</p>
                <FormErrorAlert message={issueError} />
                <div className="space-y-2">
                  {openDrafts.map((draft) => (
                    <div
                      key={draft.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-medium">
                          Draft #{draft.revision}
                        </span>
                        <p className="text-muted-foreground">
                          Plan v{draft.plan_version_number} · Created{" "}
                          {new Date(draft.created_at).toLocaleString()}
                        </p>
                      </div>
                      {canIssue && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleIssueDraft(draft.id, draft.revision)
                          }
                          disabled={issueDraft.isPending}
                        >
                          {issueDraft.isPending
                            ? "Issuing..."
                            : "Issue License"}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm font-medium">Issued Revisions</p>
              {loadingRevs ? (
                <p className="text-xs text-muted-foreground">
                  Loading revisions...
                </p>
              ) : revisions.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border/60 p-3 text-center text-xs text-muted-foreground">
                  No issued revisions yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {revisions.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-medium">
                          Revision #{rev.revision_number}
                        </span>
                        <p className="text-muted-foreground">
                          {new Date(rev.effective_from).toLocaleDateString()} –{" "}
                          {new Date(rev.expires_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {rev.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Signed Artifacts (JWS)</p>
              {loadingArtifacts ? (
                <p className="text-xs text-muted-foreground">
                  Loading artifacts...
                </p>
              ) : artifacts.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border/60 p-3 text-center text-xs text-muted-foreground">
                  No signed artifacts yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {artifacts.map((art) => (
                    <div
                      key={art.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-medium">
                          Rev #{art.license_revision_number} · Key {art.key_id}
                        </span>
                        <p className="text-muted-foreground">
                          Signed {new Date(art.created_at).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadArtifact.mutate(art.id)}
                        disabled={downloadArtifact.isPending}
                      >
                        <DownloadIcon className="mr-1.5 size-3.5" />
                        Download JWS
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
