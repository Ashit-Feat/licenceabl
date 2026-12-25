import { Fragment, useEffect, useMemo, useRef, useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import { BASE_ROUTE } from "@/app/base/const/route"
import { useCatalogEntitlements } from "@/app/base/hook/use-catalog"
import {
  useCreatePlanDraft,
  usePlan,
  usePlanDrafts,
  usePlanVersions,
  usePublishPlanDraft,
  useUpdatePlanDraft,
  useValidatePlanDraft,
} from "@/app/base/hook/use-license"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
import type { EntitlementDefinition } from "@/app/base/types/catalog-types"
import {
  CONNECTIVITY_MODE_OPTIONS,
  type DeploymentType,
  type EntitlementState,
  type PlanConfigurationPayload,
  type PlanEntitlementValue,
  type PlanValidationIssue,
} from "@/app/base/types/license-types"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  ArrowLeftIcon,
  CaretDownIcon,
  CaretRightIcon,
  CheckCircleIcon,
  FloppyDiskIcon,
  MagnifyingGlassIcon,
  PackageIcon,
  PlusIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"
import { useNavigate, useParams } from "react-router-dom"

const DEPLOYMENT_OPTIONS: { value: DeploymentType; label: string }[] = [
  { value: "on_premises", label: "On-Premises" },
  { value: "saas", label: "SaaS" },
]

function buildDefaultEntitlement(
  defn: EntitlementDefinition,
  graceDays: number
): PlanEntitlementValue {
  if (defn.fixed_structural_value !== null) {
    return {
      key: defn.key,
      value_type: defn.value_type,
      scope: defn.scope,
      unit: defn.unit,
      state: "limited",
      limit: defn.fixed_structural_value,
      enabled: null,
      allowed_values: null,
      enforcement_policy: defn.default_enforcement_policy,
      accounting_period: defn.default_accounting_period,
    }
  }
  if (defn.category === "lifecycle") {
    return {
      key: defn.key,
      value_type: defn.value_type,
      scope: defn.scope,
      unit: defn.unit,
      state: "limited",
      limit: defn.key === "lifecycle.grace_period.days" ? graceDays : 7,
      enabled: null,
      allowed_values: null,
      enforcement_policy: defn.default_enforcement_policy,
      accounting_period: defn.default_accounting_period,
    }
  }
  if (defn.value_type === "boolean") {
    return {
      key: defn.key,
      value_type: defn.value_type,
      scope: defn.scope,
      unit: defn.unit,
      state: "disabled",
      limit: null,
      enabled: false,
      allowed_values: null,
      enforcement_policy: defn.default_enforcement_policy,
      accounting_period: defn.default_accounting_period,
    }
  }
  return {
    key: defn.key,
    value_type: defn.value_type,
    scope: defn.scope,
    unit: defn.unit,
    state: "disabled",
    limit: null,
    enabled: null,
    allowed_values: null,
    enforcement_policy: defn.default_enforcement_policy,
    accounting_period: defn.default_accounting_period,
  }
}

export default function PlanDetailPage() {
  const { id: planId = "" } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { hasPermission } = useAuth()

  const canEdit = hasPermission(LICENSING_PERMISSION.PLANS_EDIT_DRAFTS)
  const canPublish = hasPermission(LICENSING_PERMISSION.PLANS_PUBLISH)

  const { data: plan, isLoading: loadingPlan } = usePlan(planId)
  const { data: drafts = [], isLoading: loadingDrafts } = usePlanDrafts(planId)
  const { data: versions = [] } = usePlanVersions(planId)
  const { data: catalog = [], isLoading: loadingCatalog } =
    useCatalogEntitlements()

  useSetBreadcrumb([
    { label: "Plans", href: BASE_ROUTE.plans },
    { label: plan?.name ?? "Plan Details" },
  ])

  const activeDraft = useMemo(
    () => drafts.find((d) => d.status === "editing") ?? null,
    [drafts]
  )

  const createDraft = useCreatePlanDraft(planId)
  const updateDraft = useUpdatePlanDraft(planId, activeDraft?.id ?? "")
  const validateDraft = useValidatePlanDraft(planId, activeDraft?.id ?? "")
  const publishDraft = usePublishPlanDraft(planId)

  const [config, setConfig] = useState<PlanConfigurationPayload | null>(null)
  const [changeSummary, setChangeSummary] = useState("")
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [expandedVersions, setExpandedVersions] = useState<
    Record<number, boolean>
  >({})
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [validationResult, setValidationResult] = useState<{
    valid: boolean
    issues: PlanValidationIssue[]
  } | null>(null)
  const validationRef = useRef<HTMLDivElement | null>(null)
  const loadedDraftIdRef = useRef<string | null>(null)
  const [statusBanner, setStatusBanner] = useState<string | null>(null)

  useEffect(() => {
    if (activeDraft) {
      setConfig(activeDraft.configuration)
      setChangeSummary(activeDraft.change_summary ?? "")
      if (loadedDraftIdRef.current !== activeDraft.id) {
        loadedDraftIdRef.current = activeDraft.id
        setValidationResult(null)
      }
    } else {
      loadedDraftIdRef.current = null
      setConfig(null)
    }
  }, [activeDraft])

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const defn of catalog) {
      set.add(defn.category)
    }
    return Array.from(set).sort()
  }, [catalog])

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase()
    return catalog.filter((defn) => {
      if (categoryFilter !== "all" && defn.category !== categoryFilter) {
        return false
      }
      if (!q) return true
      return (
        defn.display_name.toLowerCase().includes(q) ||
        defn.key.toLowerCase().includes(q) ||
        defn.description.toLowerCase().includes(q)
      )
    })
  }, [catalog, search, categoryFilter])

  const handleCreateDraft = () => {
    setErrorMessage(null)
    setStatusBanner(null)
    const latestVersion =
      plan && plan.next_version_number > 1 ? plan.next_version_number - 1 : null
    createDraft.mutate(
      {
        source_version_number: latestVersion,
        change_summary: latestVersion
          ? `Draft based on v${latestVersion}`
          : "Initial plan configuration",
      },
      {
        onError: (err) => {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to create draft."
          )
        },
      }
    )
  }

  const updateEntitlement = (
    defn: EntitlementDefinition,
    patch: Partial<PlanEntitlementValue>
  ) => {
    if (!config) return
    const current =
      config.entitlements[defn.key] ??
      buildDefaultEntitlement(defn, config.default_grace_days)
    setConfig({
      ...config,
      entitlements: {
        ...config.entitlements,
        [defn.key]: {
          ...current,
          ...patch,
        },
      },
    })
    setValidationResult(null)
    setStatusBanner(null)
  }

  const handleSaveDraft = async (): Promise<number | null> => {
    if (!activeDraft || !config) return null
    setErrorMessage(null)
    setStatusBanner(null)
    try {
      const updated = await updateDraft.mutateAsync({
        revision: activeDraft.revision,
        change_summary: changeSummary.trim() || null,
        configuration: config,
      })
      setStatusBanner("Draft saved.")
      return updated.revision
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to save draft."
      )
      return null
    }
  }

  const handleValidate = async () => {
    if (!activeDraft || !config) return
    const savedRevision = await handleSaveDraft()
    if (savedRevision === null) return
    try {
      const res = await validateDraft.mutateAsync()
      setStatusBanner(null)
      setValidationResult({ valid: res.valid, issues: res.issues })
      setTimeout(() => {
        validationRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      }, 50)
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to validate draft."
      )
    }
  }

  const handlePublish = async () => {
    if (!plan || !activeDraft || !config) return
    const savedRevision = await handleSaveDraft()
    if (savedRevision === null) return
    try {
      await publishDraft.mutateAsync({
        draftId: activeDraft.id,
        planRevision: plan.revision,
        draftRevision: savedRevision,
        changeSummary: changeSummary.trim() || null,
      })
      setStatusBanner("Plan version published successfully!")
      setValidationResult(null)
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to publish plan version."
      )
    }
  }

  if (loadingPlan || loadingDrafts) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Loading plan...
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">Plan not found.</p>
        <Button variant="outline" onClick={() => navigate(BASE_ROUTE.plans)}>
          Back to Plans
        </Button>
      </div>
    )
  }

  const publishedVersion =
    plan.next_version_number > 1 ? `v${plan.next_version_number - 1}` : "None"

  const isBusy =
    createDraft.isPending ||
    updateDraft.isPending ||
    validateDraft.isPending ||
    publishDraft.isPending

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            size="icon-sm"
            variant="outline"
            onClick={() => navigate(BASE_ROUTE.plans)}
          >
            <ArrowLeftIcon className="size-4" />
          </Button>
          <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
            <PackageIcon className="size-5 text-primary" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {plan.name}
              </h1>
              <Badge variant="outline" className="font-mono text-xs">
                {plan.code}
              </Badge>
              <Badge className="capitalize">{plan.status}</Badge>
              <Badge variant="secondary" className="font-mono text-xs">
                Published: {publishedVersion}
              </Badge>
            </div>
            {plan.description && (
              <p className="text-sm text-muted-foreground">
                {plan.description}
              </p>
            )}
          </div>
        </div>

        {!activeDraft && canEdit && plan.status === "active" && (
          <Button onClick={handleCreateDraft} disabled={isBusy}>
            <PlusIcon className="mr-1.5 size-4" />
            {createDraft.isPending ? "Creating Draft..." : "New Draft Version"}
          </Button>
        )}
      </div>

      <FormErrorAlert message={errorMessage} />

      {statusBanner && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm text-foreground">
          <CheckCircleIcon className="size-4 shrink-0 text-primary" />
          <span>{statusBanner}</span>
        </div>
      )}

      {validationResult && (
        <div
          ref={validationRef}
          className={`space-y-1.5 rounded-lg border px-4 py-3 text-sm ${
            validationResult.valid
              ? "border-primary/40 bg-primary/10"
              : "border-destructive/40 bg-destructive/10"
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {validationResult.valid ? (
              <>
                <CheckCircleIcon className="size-4 text-primary" />
                <span>Configuration is valid and ready to publish.</span>
              </>
            ) : (
              <>
                <WarningCircleIcon className="size-4 text-destructive" />
                <span>Configuration has validation issues:</span>
              </>
            )}
          </div>
          {validationResult.issues.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-xs">
              {validationResult.issues.map((issue, idx) => (
                <li key={idx}>
                  <span className="font-medium uppercase">{issue.severity}:</span>{" "}
                  {issue.message}
                  {issue.key && (
                    <span className="ml-1 font-mono text-muted-foreground">
                      ({issue.key})
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeDraft && config ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-border/60 bg-card p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">
                  Draft Configuration (Rev #{activeDraft.revision})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Set commercial terms, deployment targets, and entitlement
                  limits before publishing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canEdit && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSaveDraft}
                      disabled={isBusy}
                    >
                      <FloppyDiskIcon className="mr-1.5 size-4" />
                      {updateDraft.isPending ? "Saving..." : "Save Draft"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleValidate}
                      disabled={isBusy}
                    >
                      <ShieldCheckIcon className="mr-1.5 size-4" />
                      {validateDraft.isPending ? "Validating..." : "Validate"}
                    </Button>
                  </>
                )}
                {canPublish && (
                  <Button
                    size="sm"
                    onClick={() => setConfirmPublishOpen(true)}
                    disabled={isBusy}
                  >
                    <RocketLaunchIcon className="mr-1.5 size-4" />
                    {publishDraft.isPending
                      ? "Publishing..."
                      : "Publish Version"}
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Supported Deployments</Label>
                <div className="flex flex-wrap gap-4 pt-1">
                  {DEPLOYMENT_OPTIONS.map((opt) => {
                    const checked = config.supported_deployments.includes(
                      opt.value
                    )
                    const locked = versions.length > 0
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-2 text-sm ${
                          locked
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          disabled={locked}
                          onCheckedChange={(next) => {
                            if (locked) return
                            const nextList = next
                              ? [...config.supported_deployments, opt.value]
                              : config.supported_deployments.filter(
                                  (d) => d !== opt.value
                                )
                            setConfig({
                              ...config,
                              supported_deployments: nextList,
                            })
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    )
                  })}
                </div>
                {versions.length > 0 && (
                  <p className="text-[11px] text-muted-foreground">
                    Locked after v1 is published so existing licenses remain
                    compatible.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Permitted Connectivity Modes</Label>
                <div className="space-y-2 pt-1">
                  {CONNECTIVITY_MODE_OPTIONS.map((opt) => {
                    const checked = config.permitted_connectivity_modes.includes(
                      opt.value
                    )
                    return (
                      <label
                        key={opt.value}
                        className="flex cursor-pointer items-start gap-2.5 text-sm"
                      >
                        <Checkbox
                          className="mt-0.5"
                          checked={checked}
                          onCheckedChange={(next) => {
                            const nextList = next
                              ? [
                                  ...config.permitted_connectivity_modes,
                                  opt.value,
                                ]
                              : config.permitted_connectivity_modes.filter(
                                  (m) => m !== opt.value
                                )
                            setConfig({
                              ...config,
                              permitted_connectivity_modes: nextList,
                            })
                          }}
                        />
                        <div>
                          <div className="font-medium leading-none">
                            {opt.label}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {opt.description}
                          </p>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pd-validity">Default Validity (Days)</Label>
                <Input
                  id="pd-validity"
                  type="number"
                  min={1}
                  max={3650}
                  value={config.default_validity_days}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      default_validity_days: Number(e.target.value) || 365,
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pd-grace">Default Grace (Days)</Label>
                <Input
                  id="pd-grace"
                  type="number"
                  min={0}
                  max={365}
                  value={config.default_grace_days}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      default_grace_days: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pd-summary">Change Summary</Label>
                <Input
                  id="pd-summary"
                  placeholder="Describe this version..."
                  value={changeSummary}
                  onChange={(e) => setChangeSummary(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border/60 bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">
                  Entitlements ({catalog.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Configure resource limits, feature flags, and lifecycle rules
                  included in this plan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-56">
                  <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Filter entitlements..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat} className="capitalize">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {loadingCatalog ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Loading entitlement catalog...
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entitlement</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Scope</TableHead>
                      <TableHead className="w-72">Configuration</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCatalog.map((defn) => {
                      const val =
                        config.entitlements[defn.key] ??
                        buildDefaultEntitlement(
                          defn,
                          config.default_grace_days
                        )
                      const isLocked =
                        defn.fixed_structural_value !== null ||
                        !defn.editable_in_plan

                      return (
                        <TableRow key={defn.key}>
                          <TableCell>
                            <div className="font-medium">
                              {defn.display_name}
                            </div>
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {defn.key}
                            </div>
                            <div className="mt-0.5 max-w-md text-xs text-muted-foreground">
                              {defn.description}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {defn.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {defn.scope}
                          </TableCell>
                          <TableCell>
                            {isLocked ? (
                              <Badge variant="secondary">
                                Fixed:{" "}
                                {defn.fixed_structural_value ?? val.limit ?? 1}{" "}
                                {defn.unit}
                              </Badge>
                            ) : defn.value_type === "boolean" ? (
                              <Select
                                value={
                                  val.state === "limited" && val.enabled
                                    ? "enabled"
                                    : "disabled"
                                }
                                onValueChange={(next) =>
                                  updateEntitlement(defn, {
                                    state:
                                      next === "enabled"
                                        ? "limited"
                                        : "disabled",
                                    enabled: next === "enabled",
                                    limit: null,
                                  })
                                }
                              >
                                <SelectTrigger className="w-36">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="disabled">
                                    Disabled
                                  </SelectItem>
                                  <SelectItem value="enabled">
                                    Enabled
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            ) : defn.value_type === "allowlist" ? (
                              <div className="flex items-center gap-2">
                                <Select
                                  value={val.state}
                                  onValueChange={(next: EntitlementState) =>
                                    updateEntitlement(defn, {
                                      state: next,
                                      limit: null,
                                      allowed_values:
                                        next === "limited"
                                          ? (val.allowed_values ?? [])
                                          : null,
                                    })
                                  }
                                >
                                  <SelectTrigger className="w-28">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="disabled">
                                      Disabled
                                    </SelectItem>
                                    <SelectItem value="limited">
                                      Allowlist
                                    </SelectItem>
                                    {defn.supports_unlimited && (
                                      <SelectItem value="unlimited">
                                        Unlimited
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                                {val.state === "limited" && (
                                  <Input
                                    placeholder="val1, val2..."
                                    className="w-36 text-xs"
                                    value={(val.allowed_values ?? []).join(
                                      ", "
                                    )}
                                    onChange={(e) =>
                                      updateEntitlement(defn, {
                                        allowed_values: e.target.value
                                          .split(",")
                                          .map((s) => s.trim())
                                          .filter(Boolean),
                                      })
                                    }
                                  />
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <Select
                                  value={val.state}
                                  onValueChange={(next: EntitlementState) =>
                                    updateEntitlement(defn, {
                                      state: next,
                                      limit:
                                        next === "limited"
                                          ? (val.limit ?? 10)
                                          : null,
                                    })
                                  }
                                >
                                  <SelectTrigger className="w-28">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="disabled">
                                      Disabled
                                    </SelectItem>
                                    <SelectItem value="limited">
                                      Limited
                                    </SelectItem>
                                    {defn.supports_unlimited && (
                                      <SelectItem value="unlimited">
                                        Unlimited
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                                {val.state === "limited" && (
                                  <Input
                                    type="number"
                                    min={0}
                                    className="w-24"
                                    value={val.limit ?? 0}
                                    onChange={(e) =>
                                      updateEntitlement(defn, {
                                        limit: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      })
                                    }
                                  />
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/60 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No open draft for this plan. Click{" "}
            <span className="font-medium text-foreground">
              New Draft Version
            </span>{" "}
            above to configure entitlements and publish a new version.
          </p>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Published Versions</h2>
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Version</TableHead>
                <TableHead>Deployments & Modes</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead>Published At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {versions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-6 text-center text-sm text-muted-foreground"
                  >
                    No published versions yet.
                  </TableCell>
                </TableRow>
              ) : (
                versions.map((v) => {
                  const isExpanded = Boolean(expandedVersions[v.version_number])
                  const prevVersion = versions.find(
                    (pv) => pv.version_number === v.version_number - 1
                  )
                  const entEntries = Object.entries(
                    v.snapshot?.entitlements ?? {}
                  ).sort(([a], [b]) => a.localeCompare(b))
                  return (
                    <Fragment key={v.id}>
                      <TableRow
                        className="cursor-pointer"
                        onClick={() =>
                          setExpandedVersions((prev) => ({
                            ...prev,
                            [v.version_number]: !prev[v.version_number],
                          }))
                        }
                      >
                        <TableCell className="font-mono font-medium">
                          <div className="flex items-center gap-1.5">
                            {isExpanded ? (
                              <CaretDownIcon className="size-3.5 text-muted-foreground" />
                            ) : (
                              <CaretRightIcon className="size-3.5 text-muted-foreground" />
                            )}
                            <span>v{v.version_number}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="flex flex-wrap gap-1">
                            {v.snapshot?.supported_deployments.map((d) => (
                              <Badge
                                key={d}
                                variant="outline"
                                className="capitalize"
                              >
                                {d.replace("_", "-")}
                              </Badge>
                            ))}
                            {v.snapshot?.permitted_connectivity_modes.map(
                              (m) => (
                                <Badge
                                  key={m}
                                  variant="secondary"
                                  className="capitalize"
                                >
                                  {m.replace("_", "-")}
                                </Badge>
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {v.change_summary ?? "—"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(v.published_at).toLocaleString()}
                        </TableCell>
                      </TableRow>
                      {isExpanded && v.snapshot && (
                        <TableRow className="bg-muted/20 hover:bg-muted/20">
                          <TableCell colSpan={4} className="p-4">
                            <div className="space-y-3 text-xs">
                              <div className="flex flex-wrap gap-4 text-muted-foreground">
                                <span>
                                  Validity:{" "}
                                  <strong className="text-foreground">
                                    {v.snapshot.default_validity_days} days
                                  </strong>
                                </span>
                                <span>
                                  Grace:{" "}
                                  <strong className="text-foreground">
                                    {v.snapshot.default_grace_days} days
                                  </strong>
                                </span>
                                <span>
                                  Entitlements:{" "}
                                  <strong className="text-foreground">
                                    {entEntries.length}
                                  </strong>
                                </span>
                              </div>
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                {entEntries.map(([key, ent]) => {
                                  const prevEnt =
                                    prevVersion?.snapshot?.entitlements?.[key]
                                  const changed =
                                    prevEnt &&
                                    (prevEnt.state !== ent.state ||
                                      prevEnt.limit !== ent.limit ||
                                      prevEnt.enabled !== ent.enabled)
                                  return (
                                    <div
                                      key={key}
                                      className={`rounded-md border px-2.5 py-2 ${
                                        changed
                                          ? "border-primary/50 bg-primary/5"
                                          : "border-border/50 bg-card"
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="truncate font-mono text-[11px] font-medium">
                                          {key}
                                        </span>
                                        {changed && (
                                          <Badge
                                            variant="secondary"
                                            className="text-[10px]"
                                          >
                                            Changed vs v{v.version_number - 1}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="mt-1 text-muted-foreground">
                                        {ent.value_type === "boolean"
                                          ? ent.enabled
                                            ? "Enabled"
                                            : "Disabled"
                                          : ent.state === "unlimited"
                                            ? "Unlimited"
                                            : ent.state === "disabled"
                                              ? "Disabled"
                                              : `${ent.limit ?? 0}${ent.unit ? ` ${ent.unit}` : ""}`}
                                        {changed && prevEnt && (
                                          <span className="ml-1.5 text-[11px] text-primary">
                                            (was{" "}
                                            {prevEnt.value_type === "boolean"
                                              ? prevEnt.enabled
                                                ? "Enabled"
                                                : "Disabled"
                                              : prevEnt.state === "unlimited"
                                                ? "Unlimited"
                                                : prevEnt.state === "disabled"
                                                  ? "Disabled"
                                                  : `${prevEnt.limit ?? 0}`}
                                            )
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <ConfirmActionDialog
        open={confirmPublishOpen}
        onOpenChange={setConfirmPublishOpen}
        title="Publish Plan Version?"
        description="Are you sure you want to publish this plan version? Published versions are immutable and cannot be edited afterward."
        confirmLabel="Publish Version"
        isPending={publishDraft.isPending}
        onConfirm={() => {
          setConfirmPublishOpen(false)
          void handlePublish()
        }}
      />
    </div>
  )
}
