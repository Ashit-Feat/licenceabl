import { useEffect, useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import { useCopy } from "@/app/base/hook/use-copy"
import { useCustomers } from "@/app/base/hook/use-customer"
import {
  useCreateActivationCredential,
  useInstallations,
} from "@/app/base/hook/use-installation"
import {
  useAbandonLicenseDraft,
  useCreateLicense,
  useCreateSigningRequest,
  useDownloadSignedArtifact,
  useIssueLicenseDraft,
  useLicenseArtifacts,
  useLicenseDrafts,
  useLicenseRevisions,
  usePlanVersion,
  usePlans,
} from "@/app/base/hook/use-license"
import { RegisterInstallationDialog } from "./installation-dialogs"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ApiError, applyFormApiErrors } from "@/lib/api-error"
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  KeyIcon,
  PlusIcon,
} from "@phosphor-icons/react"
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
  permitted_connectivity_modes: ("connected" | "restricted" | "air_gapped")[]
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
    watch,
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
      permitted_connectivity_modes: ["connected"],
    },
  })

  const selectedPlanId = watch("plan_id")
  const selectedPlanVersion = watch("plan_version_number")
  const { data: planVersion } = usePlanVersion(
    selectedPlanId,
    selectedPlanId ? selectedPlanVersion : null
  )
  const supportedDeployments =
    planVersion?.snapshot?.supported_deployments ?? ["on_premises", "saas"]
  const permittedModes = planVersion?.snapshot
    ?.permitted_connectivity_modes ?? ["connected", "restricted", "air_gapped"]

  useEffect(() => {
    const snap = planVersion?.snapshot
    if (!snap) return
    if (snap.supported_deployments.length > 0) {
      setValue("deployment_type", snap.supported_deployments[0])
    }
    if (snap.permitted_connectivity_modes.length > 0) {
      setValue("permitted_connectivity_modes", [
        snap.permitted_connectivity_modes[0],
      ])
    }
    setValue("grace_days", snap.default_grace_days)
    setValue("expires_at", toIsoDate(snap.default_validity_days))
  }, [planVersion, setValue])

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
            permitted_connectivity_modes:
              values.permitted_connectivity_modes.length > 0
                ? values.permitted_connectivity_modes
                : ["connected"],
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
                      if (found && found.next_version_number > 1) {
                        setValue(
                          "plan_version_number",
                          found.next_version_number - 1
                        )
                      }
                    }}
                  >
                    <SelectTrigger id="lic-plan" className="w-full">
                      <SelectValue placeholder="Select plan..." />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((p) => {
                        const isPublished = p.next_version_number > 1
                        return (
                          <SelectItem
                            key={p.id}
                            value={p.id}
                            disabled={!isPublished}
                          >
                            {p.name} ({p.code}){" "}
                            {isPublished
                              ? `· v${p.next_version_number - 1}`
                              : "· Unpublished"}
                          </SelectItem>
                        )
                      })}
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
                      <SelectItem
                        value="on_premises"
                        disabled={
                          !supportedDeployments.includes("on_premises")
                        }
                      >
                        On-Premises
                      </SelectItem>
                      <SelectItem
                        value="saas"
                        disabled={!supportedDeployments.includes("saas")}
                      >
                        SaaS
                      </SelectItem>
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

          <div className="space-y-2">
            <Label>Permitted Connectivity Modes</Label>
            <Controller
              control={control}
              name="permitted_connectivity_modes"
              render={({ field }) => (
                <div className="flex flex-wrap gap-4 pt-1">
                  {(
                    [
                      { value: "connected", label: "Connected" },
                      { value: "restricted", label: "Restricted" },
                      { value: "air_gapped", label: "Air-Gapped" },
                    ] as const
                  ).map((opt) => {
                    const allowed = permittedModes.includes(opt.value)
                    const checked = field.value.includes(opt.value)
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2 text-sm ${
                          allowed
                            ? "cursor-pointer"
                            : "cursor-not-allowed opacity-40"
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          disabled={!allowed}
                          onCheckedChange={(next) => {
                            const nextList = next
                              ? [...field.value, opt.value]
                              : field.value.filter((m) => m !== opt.value)
                            field.onChange(nextList)
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    )
                  })}
                </div>
              )}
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
  const canAbandon = hasPermission(LICENSING_PERMISSION.LICENSES_ABANDON_DRAFTS)
  const canSign = hasPermission(LICENSING_PERMISSION.SIGNING_REQUEST)
  const canManageInstallations = hasPermission(
    LICENSING_PERMISSION.INSTALLATIONS_MANAGE
  )
  const canManageCredentials = hasPermission(
    LICENSING_PERMISSION.ACTIVATION_CREDENTIALS_MANAGE
  )
  const [issueError, setIssueError] = useState<string | null>(null)
  const [signError, setSignError] = useState<string | null>(null)
  const [credError, setCredError] = useState<string | null>(null)
  const [rawToken, setRawToken] = useState<string | null>(null)
  const [registerInstallOpen, setRegisterInstallOpen] = useState(false)
  const { showCopiedSuccess, copy } = useCopy({ text: rawToken ?? "" })

  useEffect(() => {
    setIssueError(null)
    setSignError(null)
    setCredError(null)
    setRawToken(null)
  }, [open, license?.id])

  const { data: drafts = [] } = useLicenseDrafts(
    open && license ? license.id : ""
  )
  const openDrafts = drafts.filter((d) => d.status === "editing")
  const issueDraft = useIssueLicenseDraft(license?.id ?? "")
  const abandonDraft = useAbandonLicenseDraft(license?.id ?? "")

  const { data: installations = [] } = useInstallations(
    open && license ? { license_id: license.id } : {}
  )
  const activeInstallation =
    installations.find((i) => i.registration_status !== "retired") ?? null
  const createCredential = useCreateActivationCredential()

  const { data: revisions = [], isLoading: loadingRevs } = useLicenseRevisions(
    open && license ? license.id : ""
  )
  const { data: artifacts = [], isLoading: loadingArtifacts } =
    useLicenseArtifacts(open && license ? license.id : "")
  const createSigningRequest = useCreateSigningRequest(license?.id ?? "")
  const downloadArtifact = useDownloadSignedArtifact()

  const handleGenerateToken = () => {
    if (!license || !activeInstallation) return
    setCredError(null)
    createCredential.mutate(
      {
        customer_id: license.customer_id,
        license_id: license.id,
        installation_id: activeInstallation.id,
        max_uses: 1,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        onSuccess: (res) => setRawToken(res.raw_credential),
        onError: (err) =>
          setCredError(
            err instanceof Error
              ? err.message
              : "Failed to generate activation key."
          ),
      }
    )
  }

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
        onSuccess: () => {
          onOpenChange(false)
        },
        onError: (err) => {
          if (err instanceof ApiError && Array.isArray(err.details?.issues)) {
            const msgs = (err.details.issues as { message?: string }[])
              .map((i) => i.message)
              .filter(Boolean)
            if (msgs.length > 0) {
              setIssueError(msgs.join(" "))
              return
            }
          }
          setIssueError(
            err instanceof Error ? err.message : "Failed to issue license draft."
          )
        },
      }
    )
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            setRawToken(null)
            setCredError(null)
          }
          onOpenChange(next)
        }}
      >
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
                <Badge className="mt-1 capitalize">
                  {license.administrative_status}
                </Badge>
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
                  {license.next_revision_number > 1
                    ? `v${license.next_revision_number - 1}`
                    : "Draft"}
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
                          {draft.plan_version_number
                            ? `Plan v${draft.plan_version_number} · `
                            : ""}
                          Created{" "}
                          {new Date(draft.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {canAbandon && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIssueError(null)
                              abandonDraft.mutate(draft.id, {
                                onError: (err) => {
                                  setIssueError(
                                    err instanceof Error
                                      ? err.message
                                      : "Failed to abandon draft."
                                  )
                                },
                              })
                            }}
                            disabled={
                              issueDraft.isPending || abandonDraft.isPending
                            }
                          >
                            {abandonDraft.isPending
                              ? "Abandoning..."
                              : "Abandon Draft"}
                          </Button>
                        )}
                        {canIssue && (
                          <Button
                            size="sm"
                            onClick={() =>
                              handleIssueDraft(draft.id, draft.revision)
                            }
                            disabled={
                              issueDraft.isPending || abandonDraft.isPending
                            }
                          >
                            {issueDraft.isPending
                              ? "Issuing..."
                              : "Issue License"}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm font-medium">Issued Revisions</p>
              <FormErrorAlert message={signError} />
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
                  {revisions.map((rev) => {
                    const isSigned = artifacts.some(
                      (a) => a.license_revision_number === rev.revision_number
                    )
                    return (
                      <div
                        key={rev.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-medium">
                              Revision #{rev.revision_number}
                            </span>
                            <Badge variant="outline" className="capitalize">
                              {rev.license_category}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-muted-foreground">
                            {new Date(rev.effective_from).toLocaleDateString()} –{" "}
                            {new Date(rev.expires_at).toLocaleDateString()}
                          </p>
                        </div>
                        {isSigned ? (
                          <Badge variant="secondary">Signed</Badge>
                        ) : (
                          canSign && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={createSigningRequest.isPending}
                              onClick={() => {
                                setSignError(null)
                                createSigningRequest.mutate(
                                  rev.revision_number,
                                  {
                                    onError: (err) => {
                                      setSignError(
                                        err instanceof Error
                                          ? err.message
                                          : "Failed to sign revision."
                                      )
                                    },
                                  }
                                )
                              }}
                            >
                              {createSigningRequest.isPending
                                ? "Signing..."
                                : "Sign & Generate JWS"}
                            </Button>
                          )
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Deployment & Activation</p>
              {license.next_revision_number <= 1 ? (
                <p className="rounded-lg border border-dashed border-border/60 p-3 text-center text-xs text-muted-foreground">
                  Issue this license first before registering a deployment.
                </p>
              ) : !activeInstallation ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-border/60 p-3 text-xs">
                  <span className="text-muted-foreground">
                    No server/installation registered for this license yet.
                  </span>
                  {canManageInstallations && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRegisterInstallOpen(true)}
                    >
                      <PlusIcon className="mr-1.5 size-3.5" />
                      Register Installation
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2 rounded-lg border border-border/60 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {activeInstallation.installation_name}
                        </span>
                        <Badge variant="outline" className="capitalize">
                          {activeInstallation.connectivity_mode}
                        </Badge>
                        <Badge variant="secondary" className="capitalize">
                          {activeInstallation.registration_status.replace(
                            "_",
                            " "
                          )}
                        </Badge>
                      </div>
                      <p className="mt-0.5 font-mono text-muted-foreground">
                        UID: {activeInstallation.installation_uid}
                      </p>
                    </div>
                    {canManageCredentials &&
                      activeInstallation.registration_status ===
                        "pending_activation" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleGenerateToken}
                          disabled={createCredential.isPending}
                        >
                          <KeyIcon className="mr-1.5 size-3.5" />
                          {createCredential.isPending
                            ? "Generating..."
                            : "Generate Activation Key"}
                        </Button>
                      )}
                  </div>
                  <FormErrorAlert message={credError} />
                  {rawToken && (
                    <div className="mt-2 flex items-center gap-2 rounded-md border border-primary/40 bg-primary/5 p-2">
                      <code className="flex-1 truncate font-mono text-xs">
                        {rawToken}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copy()}
                      >
                        {showCopiedSuccess ? (
                          <CheckIcon className="size-4 text-primary" />
                        ) : (
                          <CopyIcon className="size-4" />
                        )}
                      </Button>
                    </div>
                  )}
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
                          Rev #{art.license_revision_number} · Key{" "}
                          {art.signing_key_id}
                        </span>
                        <p className="text-muted-foreground">
                          Signed {new Date(art.issued_at).toLocaleString()}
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

    {license && (
      <RegisterInstallationDialog
        open={registerInstallOpen}
        onOpenChange={setRegisterInstallOpen}
        defaultCustomerId={license.customer_id}
        defaultLicenseId={license.id}
      />
    )}
    </>
  )
}
