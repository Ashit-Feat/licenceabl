import { useState } from "react"
import { useCopy } from "@/app/base/hook/use-copy"
import { useCustomers } from "@/app/base/hook/use-customer"
import { useLicenses } from "@/app/base/hook/use-license"
import {
  useCreateActivationCredential,
  useDownloadDeploymentAuthorization,
  useInstallationAuthorizations,
  useRegisterInstallation,
  useRetireInstallation,
} from "@/app/base/hook/use-installation"
import type {
  ConnectivityMode,
  InstallationResponse,
} from "@/app/base/types/installation-types"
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
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { applyFormApiErrors } from "@/lib/api-error"
import { CheckIcon, CopyIcon, DownloadIcon, KeyIcon } from "@phosphor-icons/react"
import { Controller, useForm } from "react-hook-form"

interface RegisterInstallationFormValues {
  installation_uid: string
  customer_id: string
  license_id: string
  installation_name: string
  environment: string
  connectivity_mode: ConnectivityMode
  product_version: string
  public_key_pem: string
}

export function RegisterInstallationDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const registerMutation = useRegisterInstallation()
  const { data: customersData } = useCustomers({ limit: 100 })
  const customers = customersData?.items ?? []

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<RegisterInstallationFormValues>({
    defaultValues: {
      installation_uid: "",
      customer_id: "",
      license_id: "",
      installation_name: "",
      environment: "production",
      connectivity_mode: "connected",
      product_version: "",
      public_key_pem: "",
    },
  })

  const selectedCustomerId = watch("customer_id")
  const { data: licensesData } = useLicenses(
    selectedCustomerId ? { customer_id: selectedCustomerId, limit: 100 } : {}
  )
  const licenses = selectedCustomerId ? (licensesData?.items ?? []) : []

  const onSubmit = (values: RegisterInstallationFormValues) => {
    registerMutation.mutate(
      {
        body: {
          installation_uid: values.installation_uid.trim(),
          customer_id: values.customer_id,
          license_id: values.license_id,
          installation_name: values.installation_name.trim(),
          environment: values.environment.trim(),
          connectivity_mode: values.connectivity_mode,
          public_key_pem: values.public_key_pem.trim(),
          product_version: values.product_version.trim() || null,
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
          <DialogTitle>Register Installation</DialogTitle>
          <DialogDescription>
            Register an on-premises or offline Agentabl deployment and bind it
            to a customer license.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorAlert message={errors.root?.message} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="inst-customer">Customer *</Label>
              <Controller
                control={control}
                name="customer_id"
                rules={{ required: "Customer is required" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val)
                      setValue("license_id", "")
                    }}
                  >
                    <SelectTrigger id="inst-customer" className="w-full">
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
              <Label htmlFor="inst-license">License *</Label>
              <Controller
                control={control}
                name="license_id"
                rules={{ required: "License is required" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={!selectedCustomerId}
                  >
                    <SelectTrigger id="inst-license" className="w-full">
                      <SelectValue
                        placeholder={
                          selectedCustomerId
                            ? "Select license..."
                            : "Select customer first"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {licenses.map((lic) => {
                        const isIssued = lic.next_revision_number > 1
                        return (
                          <SelectItem
                            key={lic.id}
                            value={lic.id}
                            disabled={!isIssued}
                          >
                            {lic.name} ({lic.license_number}){" "}
                            {isIssued
                              ? `· v${lic.next_revision_number - 1}`
                              : "· Draft (Issue first)"}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.license_id && (
                <p className="text-xs text-destructive">
                  {errors.license_id.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="inst-name">Installation Name *</Label>
              <Input
                id="inst-name"
                placeholder="e.g. Acme Prod Cluster"
                {...register("installation_name", {
                  required: "Installation name is required",
                })}
              />
              {errors.installation_name && (
                <p className="text-xs text-destructive">
                  {errors.installation_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inst-uid">Installation UID *</Label>
              <Input
                id="inst-uid"
                placeholder="e.g. acme-prod-us-east-1"
                {...register("installation_uid", {
                  required: "Installation UID is required",
                  minLength: { value: 4, message: "Minimum 4 characters" },
                })}
              />
              {errors.installation_uid && (
                <p className="text-xs text-destructive">
                  {errors.installation_uid.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="inst-env">Environment *</Label>
              <Input
                id="inst-env"
                placeholder="production"
                {...register("environment", {
                  required: "Environment is required",
                })}
              />
              {errors.environment && (
                <p className="text-xs text-destructive">
                  {errors.environment.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inst-mode">Connectivity Mode *</Label>
              <Controller
                control={control}
                name="connectivity_mode"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="inst-mode" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="connected">Connected</SelectItem>
                      <SelectItem value="restricted">Restricted</SelectItem>
                      <SelectItem value="air_gapped">Air-Gapped</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inst-version">Product Version</Label>
              <Input
                id="inst-version"
                placeholder="e.g. 2.4.0"
                {...register("product_version")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inst-pubkey">Ed25519 Public Key (PEM) *</Label>
            <Textarea
              id="inst-pubkey"
              rows={4}
              placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
              className="font-mono text-xs"
              {...register("public_key_pem", {
                required: "Public key PEM is required",
                minLength: { value: 32, message: "Invalid PEM public key" },
              })}
            />
            {errors.public_key_pem && (
              <p className="text-xs text-destructive">
                {errors.public_key_pem.message}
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
            <Button type="submit" disabled={registerMutation.isPending}>
              {registerMutation.isPending
                ? "Registering..."
                : "Register Installation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function RetireInstallationDialog({
  installation,
  open,
  onOpenChange,
}: {
  installation: InstallationResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const retireMutation = useRetireInstallation(installation?.id ?? "")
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
    if (!installation) return
    retireMutation.mutate(
      { reason: values.reason.trim() },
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
          <DialogTitle>Retire Installation</DialogTitle>
          <DialogDescription>
            Retire{" "}
            <span className="font-medium text-foreground">
              {installation?.installation_name}
            </span>
            . This action marks the installation as retired and prevents further
            activations.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormErrorAlert message={errors.root?.message} />

          <div className="space-y-1.5">
            <Label htmlFor="retire-reason">Retirement Reason *</Label>
            <Textarea
              id="retire-reason"
              rows={3}
              placeholder="e.g. Decommissioned cluster, migrated to new host"
              {...register("reason", { required: "Reason is required" })}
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
              disabled={retireMutation.isPending}
            >
              {retireMutation.isPending ? "Retiring..." : "Retire Installation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function InstallationDetailDialog({
  installation,
  open,
  onOpenChange,
  canManageCredentials,
}: {
  installation: InstallationResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
  canManageCredentials: boolean
}) {
  const { data: authorizations = [], isLoading: loadingAuths } =
    useInstallationAuthorizations(open && installation ? installation.id : "")
  const createCredential = useCreateActivationCredential()
  const downloadAuth = useDownloadDeploymentAuthorization()
  const [rawToken, setRawToken] = useState<string | null>(null)
  const [credError, setCredError] = useState<string | null>(null)
  const { showCopiedSuccess, copy } = useCopy({ text: rawToken ?? "" })

  const handleGenerateCredential = () => {
    if (!installation || !installation.license_id) return
    setCredError(null)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    createCredential.mutate(
      {
        customer_id: installation.customer_id,
        license_id: installation.license_id,
        installation_id: installation.id,
        max_uses: 1,
        expires_at: expiresAt,
      },
      {
        onSuccess: (res) => {
          setRawToken(res.raw_credential)
        },
        onError: (err) => {
          setCredError(
            err instanceof Error
              ? err.message
              : "Failed to generate activation credential."
          )
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setRawToken(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {installation?.installation_name ?? "Installation Details"}
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            UID: {installation?.installation_uid}
          </DialogDescription>
        </DialogHeader>

        {installation && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border/60 bg-muted/20 p-3 text-xs sm:grid-cols-4">
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge
                  variant={
                    installation.registration_status === "active"
                      ? "default"
                      : "secondary"
                  }
                  className="mt-1 capitalize"
                >
                  {installation.registration_status}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Mode</p>
                <p className="mt-1 font-medium capitalize">
                  {installation.connectivity_mode}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Environment</p>
                <p className="mt-1 font-medium">{installation.environment}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Lease Seq</p>
                <p className="mt-1 font-mono font-medium">
                  {installation.next_lease_sequence}
                </p>
              </div>
            </div>

            {canManageCredentials &&
              installation.registration_status !== "retired" && (
                <div className="space-y-2 rounded-lg border border-border/60 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        Activation Credential
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Generate a single-use 24h activation token for this
                        installation.
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleGenerateCredential}
                      disabled={createCredential.isPending}
                    >
                      <KeyIcon className="mr-1.5 size-3.5" />
                      {createCredential.isPending
                        ? "Generating..."
                        : "Generate Token"}
                    </Button>
                  </div>

                  {credError && <FormErrorAlert message={credError} />}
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

            <div className="space-y-2">
              <p className="text-sm font-medium">Deployment Authorizations</p>
              {loadingAuths ? (
                <p className="text-xs text-muted-foreground">
                  Loading authorizations...
                </p>
              ) : authorizations.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
                  No deployment authorizations issued for this installation yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {authorizations.map((auth) => (
                    <div
                      key={auth.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-medium">
                            Seq #{auth.lease_sequence}
                          </span>
                          <Badge variant="outline" className="capitalize">
                            {auth.status}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground">
                          Valid until{" "}
                          {new Date(auth.valid_until).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadAuth.mutate(auth.id)}
                        disabled={downloadAuth.isPending}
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
