import { useState } from "react"
import { useAuth } from "@/app/auth/hook/use-auth"
import {
  useRegisterSigningKey,
  useSigningKeys,
} from "@/app/base/hook/use-license"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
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
import { KeyIcon, PlusIcon } from "@phosphor-icons/react"
import { useForm } from "react-hook-form"

export default function SigningPage() {
  useSetBreadcrumb([{ label: "Signing & Keys" }])

  const { hasPermission } = useAuth()
  const canManage = hasPermission(LICENSING_PERMISSION.SIGNING_KEYS_MANAGE)

  const { data: keys = [], isLoading } = useSigningKeys()
  const registerKey = useRegisterSigningKey()
  const [registerOpen, setRegisterOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<{ key_id: string; public_key_pem: string }>({
    defaultValues: { key_id: "", public_key_pem: "" },
  })

  const onSubmit = (values: { key_id: string; public_key_pem: string }) => {
    registerKey.mutate(
      {
        key_id: values.key_id.trim(),
        public_key_pem: values.public_key_pem.trim(),
        algorithm: "EdDSA",
      },
      {
        onSuccess: () => {
          reset()
          setRegisterOpen(false)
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
            <KeyIcon className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Signing & Keys
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage Ed25519 public signing keys used to verify commercial
              statements and deployment authorizations.
            </p>
          </div>
        </div>

        {canManage && (
          <Button onClick={() => setRegisterOpen(true)}>
            <PlusIcon className="mr-1.5 size-4" />
            Register Public Key
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Key ID</TableHead>
              <TableHead>Algorithm</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  Loading signing keys...
                </TableCell>
              </TableRow>
            ) : keys.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No signing keys registered.
                </TableCell>
              </TableRow>
            ) : (
              keys.map((k) => (
                <TableRow key={k.key_id}>
                  <TableCell className="font-mono text-sm font-medium">
                    {k.key_id}
                  </TableCell>
                  <TableCell className="text-sm">{k.algorithm}</TableCell>
                  <TableCell>
                    <Badge
                      variant={k.status === "active" ? "default" : "secondary"}
                      className="capitalize"
                    >
                      {k.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(k.created_at).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={registerOpen}
        onOpenChange={(next) => {
          if (!next) reset()
          setRegisterOpen(next)
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Register Public Signing Key</DialogTitle>
            <DialogDescription>
              Register an Ed25519 public key (private keys are never accepted).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormErrorAlert message={errors.root?.message} />

            <div className="space-y-1.5">
              <Label htmlFor="sk-id">Key ID *</Label>
              <Input
                id="sk-id"
                placeholder="e.g. agentabl-prod-2026-01"
                {...register("key_id", { required: "Key ID is required" })}
              />
              {errors.key_id && (
                <p className="text-xs text-destructive">
                  {errors.key_id.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sk-pem">Public Key (PEM) *</Label>
              <Textarea
                id="sk-pem"
                rows={4}
                className="font-mono text-xs"
                placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
                {...register("public_key_pem", {
                  required: "Public key PEM is required",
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
                onClick={() => setRegisterOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={registerKey.isPending}>
                {registerKey.isPending ? "Registering..." : "Register Key"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
