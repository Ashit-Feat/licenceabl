import { AUTH_ROUTE } from "@/app/auth/const/route"
import type { StaffUserResponse } from "@/app/auth/types/data"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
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
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { applyFormApiErrors } from "@/lib/api-error"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import {
  useCreateStaffUser,
  useIssueStaffPasswordReset,
  useResendStaffInvite,
  useUpdateStaffRoles,
  useUpdateStaffUser,
} from "../../hook/use-staff"
import {
  STAFF_ROLES,
  type PasswordResetIssueResponse,
  type StaffUserCreateResponse,
} from "../../types/staff-types"

function buildSetPasswordLink(token: string): string {
  return `${window.location.origin}${AUTH_ROUTE.setPassword}?token=${encodeURIComponent(token)}`
}

function TokenLinkBox({
  label,
  token,
  emailSent,
}: {
  label: string
  token: string | null
  emailSent?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const [showManualLink, setShowManualLink] = useState(emailSent !== true)

  const statusBanner =
    emailSent === true ? (
      <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">
        Email sent successfully to the user&apos;s inbox.
      </div>
    ) : emailSent === false ? (
      <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
        Email was not sent (check{" "}
        <code className="font-mono">LICENSING_MAIL_PROVIDER=smtp</code> and SMTP
        settings in backend <code className="font-mono">.env</code>). You can
        share this one-time link manually below.
      </div>
    ) : null

  if (!token) {
    return (
      <div className="flex flex-col gap-3">
        {statusBanner}
        <p className="text-sm text-muted-foreground">
          The link token is hidden by server configuration.
        </p>
      </div>
    )
  }

  const link = buildSetPasswordLink(token)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {statusBanner}
      {emailSent === true && !showManualLink ? (
        <button
          type="button"
          className="w-fit text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          onClick={() => setShowManualLink(true)}
        >
          Show manual fallback link
        </button>
      ) : (
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <code className="block min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap rounded-md border bg-muted px-2.5 py-2 font-mono text-xs">
              {link}
            </code>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={handleCopy}
            >
              {copied ? (
                <CheckIcon className="size-4" />
              ) : (
                <CopyIcon className="size-4" />
              )}
              {copied ? "Copied" : "Copy Link"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Admins only need this fallback link if email delivery is disabled or
            delayed. Send it directly to the user to set their password.
          </p>
        </div>
      )}
    </div>
  )
}

interface CreateStaffFormValues {
  email: string
  display_name: string
}

export function CreateStaffDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createMutation = useCreateStaffUser()
  const resendMutation = useResendStaffInvite()
  const [selectedRoles, setSelectedRoles] = useState<string[]>([
    "licensing-configurators",
  ])
  const [roleError, setRoleError] = useState<string | null>(null)
  const [createdResult, setCreatedResult] =
    useState<StaffUserCreateResponse | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateStaffFormValues>({
    defaultValues: { email: "", display_name: "" },
  })

  const toggleRole = (role: string) => {
    setRoleError(null)
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    )
  }

  const onSubmit = (values: CreateStaffFormValues) => {
    if (selectedRoles.length === 0) {
      setRoleError("Select at least one role for this staff member.")
      return
    }
    setRoleError(null)
    createMutation.mutate(
      {
        email: values.email.trim(),
        display_name: values.display_name.trim(),
        roles: selectedRoles,
        initial_password: null,
      },
      {
        onSuccess: (res) => setCreatedResult(res),
        onError: (err) => applyFormApiErrors(err, setError),
      }
    )
  }

  const handleResendAfterCreate = () => {
    if (!createdResult) {
      return
    }
    resendMutation.mutate(createdResult.user.id, {
      onSuccess: (res) => {
        setCreatedResult({
          user: createdResult.user,
          email_sent: res.email_sent,
          setup_token: res.reset_token,
        })
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {createdResult ? "Staff Invitation Created" : "Invite Staff"}
          </DialogTitle>
          <DialogDescription>
            {createdResult
              ? `Invitation created for ${createdResult.user.email}.`
              : "A single-use setup link (valid for 24 hours) will be emailed so the user can set their own password."}
          </DialogDescription>
        </DialogHeader>

        {createdResult ? (
          <div className="flex flex-col gap-4">
            <FormErrorAlert error={resendMutation.error} />
            <TokenLinkBox
              label="Single-use password setup link"
              token={createdResult.setup_token}
              emailSent={createdResult.email_sent}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={resendMutation.isPending}
                onClick={handleResendAfterCreate}
              >
                {resendMutation.isPending && <Spinner />}
                Resend Invite
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <FieldGroup className="gap-4">
              <FormErrorAlert error={createMutation.error} />

              <Field>
                <FieldLabel htmlFor="staff-email">Email</FieldLabel>
                <Input
                  id="staff-email"
                  type="email"
                  placeholder="user@agentabl.com"
                  {...register("email", { required: "Email is required" })}
                />
                <FieldError errors={[errors.email]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="staff-name">Display Name</FieldLabel>
                <Input
                  id="staff-name"
                  placeholder="Jane Doe"
                  {...register("display_name", {
                    required: "Display name is required",
                  })}
                />
                <FieldError errors={[errors.display_name]} />
              </Field>

              <Field>
                <FieldLabel>Roles</FieldLabel>
                <div className="grid grid-cols-1 gap-1.5 rounded-md border p-3 sm:grid-cols-2">
                  {STAFF_ROLES.map((role) => (
                    <label
                      key={role}
                      className="flex cursor-pointer items-center gap-2 text-xs"
                    >
                      <Checkbox
                        checked={selectedRoles.includes(role)}
                        onCheckedChange={() => toggleRole(role)}
                      />
                      <span className="truncate font-mono">{role}</span>
                    </label>
                  ))}
                </div>
                {roleError ? (
                  <p className="text-xs text-destructive">{roleError}</p>
                ) : (
                  <FieldDescription className="text-xs">
                    Select one or more RBAC roles for this staff member.
                  </FieldDescription>
                )}
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={createMutation.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Spinner />}
                Send Invite
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

interface EditStaffFormValues {
  display_name: string
  is_active: boolean
  password_change_required: boolean
}

export function EditStaffDialog({
  staffUser,
  open,
  onOpenChange,
}: {
  staffUser: StaffUserResponse
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const updateMutation = useUpdateStaffUser()

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EditStaffFormValues>({
    defaultValues: {
      display_name: staffUser.display_name,
      is_active: staffUser.is_active,
      password_change_required: staffUser.password_change_required,
    },
  })

  const onSubmit = (values: EditStaffFormValues) => {
    updateMutation.mutate(
      {
        userId: staffUser.id,
        body: {
          display_name: values.display_name.trim(),
          is_active: values.is_active,
          password_change_required: values.password_change_required,
        },
      },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => applyFormApiErrors(err, setError),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Staff User</DialogTitle>
          <DialogDescription>{staffUser.email}</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormErrorAlert error={updateMutation.error} />

            <Field>
              <FieldLabel htmlFor="edit-staff-name">Display Name</FieldLabel>
              <Input
                id="edit-staff-name"
                {...register("display_name", {
                  required: "Display name is required",
                })}
              />
              <FieldError errors={[errors.display_name]} />
            </Field>

            <Controller
              control={control}
              name="is_active"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(Boolean(v))}
                  />
                  <span>Account active</span>
                </label>
              )}
            />

            <Controller
              control={control}
              name="password_change_required"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(Boolean(v))}
                  />
                  <span>Require password change on next request</span>
                </label>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updateMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Spinner />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function EditStaffRolesDialog({
  staffUser,
  open,
  onOpenChange,
}: {
  staffUser: StaffUserResponse
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const rolesMutation = useUpdateStaffRoles()
  const [roles, setRoles] = useState<string[]>(staffUser.roles)

  const toggleRole = (role: string) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    rolesMutation.mutate(
      { userId: staffUser.id, body: { roles } },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Roles</DialogTitle>
          <DialogDescription>
            Update roles for {staffUser.display_name} ({staffUser.email}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormErrorAlert error={rolesMutation.error} />

          <div className="grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-2">
            {STAFF_ROLES.map((role) => (
              <label
                key={role}
                className="flex cursor-pointer items-center gap-2 text-xs"
              >
                <Checkbox
                  checked={roles.includes(role)}
                  onCheckedChange={() => toggleRole(role)}
                />
                <span className="truncate font-mono">{role}</span>
              </label>
            ))}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={rolesMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={rolesMutation.isPending}>
              {rolesMutation.isPending && <Spinner />}
              Update Roles
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function PasswordResetDialog({
  staffUser,
  open,
  onOpenChange,
}: {
  staffUser: StaffUserResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const resetMutation = useIssueStaffPasswordReset()
  const [result, setResult] = useState<PasswordResetIssueResponse | null>(null)

  if (!staffUser) {
    return null
  }

  const handleSend = () => {
    resetMutation.mutate(staffUser.id, {
      onSuccess: (res) => setResult(res),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {result ? "Password Reset Issued" : "Send Password Reset Email"}
          </DialogTitle>
          <DialogDescription>
            {result
              ? `Expires at ${new Date(result.expires_at).toLocaleString()}.`
              : `Issue a single-use password reset link for ${staffUser.display_name} (${staffUser.email}) and send it by email.`}
          </DialogDescription>
        </DialogHeader>

        <FormErrorAlert error={resetMutation.error} />

        {result ? (
          <>
            <TokenLinkBox
              label="Single-use password reset link"
              token={result.reset_token}
              emailSent={result.email_sent}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={resetMutation.isPending}
                onClick={handleSend}
              >
                {resetMutation.isPending && <Spinner />}
                Resend Email
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={resetMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={resetMutation.isPending}
              onClick={handleSend}
            >
              {resetMutation.isPending && <Spinner />}
              Send Email
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function ResendInviteDialog({
  staffUser,
  open,
  onOpenChange,
}: {
  staffUser: StaffUserResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const resendMutation = useResendStaffInvite()
  const [result, setResult] = useState<PasswordResetIssueResponse | null>(null)

  if (!staffUser) {
    return null
  }

  const handleSend = () => {
    resendMutation.mutate(staffUser.id, {
      onSuccess: (res) => setResult(res),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {result ? "Invitation Sent" : "Resend Invitation Email"}
          </DialogTitle>
          <DialogDescription>
            {result
              ? `Expires at ${new Date(result.expires_at).toLocaleString()}.`
              : `Send a fresh 24-hour invitation email to ${staffUser.display_name} (${staffUser.email}).`}
          </DialogDescription>
        </DialogHeader>

        <FormErrorAlert error={resendMutation.error} />

        {result ? (
          <>
            <TokenLinkBox
              label="Single-use password setup link"
              token={result.reset_token}
              emailSent={result.email_sent}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={resendMutation.isPending}
                onClick={handleSend}
              >
                {resendMutation.isPending && <Spinner />}
                Resend Again
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={resendMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={resendMutation.isPending}
              onClick={handleSend}
            >
              {resendMutation.isPending && <Spinner />}
              Send Invite Email
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
