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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Spinner } from "@/components/ui/spinner"
import { CheckIcon, CopyIcon, ShieldCheckIcon } from "@phosphor-icons/react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { QRCodeSVG } from "qrcode.react"
import { useState } from "react"
import { useAuth, useConfirmMfa, useEnrollMfa } from "../../hook/use-auth"
import type { MfaEnrollmentResponse } from "../../types/data"

interface MfaEnrollmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MfaEnrollmentDialog({
  open,
  onOpenChange,
}: MfaEnrollmentDialogProps) {
  const { user } = useAuth()
  const enrollMutation = useEnrollMfa()
  const confirmMutation = useConfirmMfa()

  const [enrollment, setEnrollment] = useState<MfaEnrollmentResponse | null>(
    null
  )
  const [totpCode, setTotpCode] = useState("")
  const [validationError, setValidationError] = useState<string | null>(null)
  const [copiedField, setCopiedField] = useState<
    "secret" | "uri" | "codes" | null
  >(null)
  const [confirmed, setConfirmed] = useState(false)

  const handleCopy = async (
    value: string,
    field: "secret" | "uri" | "codes"
  ) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      // Clipboard write unavailable in insecure context
    }
  }

  const handleStartEnrollment = () => {
    setValidationError(null)
    enrollMutation.mutate(undefined, {
      onSuccess: (data) => setEnrollment(data),
    })
  }

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (totpCode.trim().length < 6) {
      setValidationError("Enter the 6-digit code from your authenticator app.")
      return
    }
    setValidationError(null)
    confirmMutation.mutate(
      { code: totpCode.trim() },
      { onSuccess: () => setConfirmed(true) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheckIcon className="size-5 text-primary" />
            {user?.mfa_enabled
              ? "Rotate Multi-Factor Authentication"
              : "Set Up Multi-Factor Authentication"}
          </DialogTitle>
          <DialogDescription>
            TOTP authenticator verification is required before performing
            privileged licensing and signing actions.
          </DialogDescription>
        </DialogHeader>

        <FormErrorAlert
          error={confirmMutation.error ?? enrollMutation.error}
          message={validationError}
        />

        {confirmed ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-sm">
              Multi-factor authentication is now active and your session has
              been upgraded.
            </div>
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </div>
        ) : !enrollment ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {user?.mfa_enabled
                ? "Replacing MFA requires password and current TOTP reauthentication, and generates a new secret and recovery codes."
                : "Generate a TOTP setup secret for your authenticator app (Google Authenticator, 1Password, Authy) and save your recovery codes."}
            </p>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={enrollMutation.isPending}
                onClick={handleStartEnrollment}
              >
                {enrollMutation.isPending && <Spinner />}
                Generate Setup Secret
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="flex flex-col gap-4">
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
                <Field className="w-auto">
                  <FieldLabel>Scan QR Code</FieldLabel>
                  <div className="flex flex-col items-center gap-2 rounded-lg border bg-muted/40 p-3">
                    <div className="rounded-md border bg-white p-2">
                      <QRCodeSVG
                        value={enrollment.provisioning_uri}
                        size={140}
                        level="M"
                      />
                    </div>
                    <p className="max-w-36 text-center text-[11px] leading-tight text-muted-foreground">
                      Google Authenticator, Authy, or 1Password
                    </p>
                  </div>
                </Field>

                <div className="flex min-w-0 flex-col gap-3">
                  <Field>
                    <FieldLabel>Setup Key (Base32)</FieldLabel>
                    <div className="flex items-center gap-2">
                      <code className="min-w-0 flex-1 truncate rounded-md border bg-muted px-2.5 py-1.5 font-mono text-xs">
                        {enrollment.secret}
                      </code>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(enrollment.secret, "secret")}
                      >
                        {copiedField === "secret" ? (
                          <CheckIcon className="size-4" />
                        ) : (
                          <CopyIcon className="size-4" />
                        )}
                        Copy
                      </Button>
                    </div>
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Recovery Codes</FieldLabel>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() =>
                          handleCopy(
                            enrollment.recovery_codes.join("\n"),
                            "codes"
                          )
                        }
                      >
                        {copiedField === "codes" ? (
                          <CheckIcon className="size-3.5" />
                        ) : (
                          <CopyIcon className="size-3.5" />
                        )}
                        Copy All
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-md border bg-muted/60 p-2.5 font-mono text-xs">
                      {enrollment.recovery_codes.map((code) => (
                        <span key={code}>{code}</span>
                      ))}
                    </div>
                    <FieldDescription className="text-xs">
                      Save these single-use codes in a safe place.
                    </FieldDescription>
                  </Field>
                </div>
              </div>

              <Field>
                <FieldLabel htmlFor="mfa-enroll-code">
                  Enter 6-digit verification code
                </FieldLabel>
                <InputOTP
                  id="mfa-enroll-code"
                  maxLength={6}
                  pattern={REGEXP_ONLY_DIGITS}
                  value={totpCode}
                  onChange={setTotpCode}
                >
                  <InputOTPGroup className="w-full justify-between">
                    <InputOTPSlot className="size-11 rounded-lg border" index={0} />
                    <InputOTPSlot className="size-11 rounded-lg border" index={1} />
                    <InputOTPSlot className="size-11 rounded-lg border" index={2} />
                    <InputOTPSlot className="size-11 rounded-lg border" index={3} />
                    <InputOTPSlot className="size-11 rounded-lg border" index={4} />
                    <InputOTPSlot className="size-11 rounded-lg border" index={5} />
                  </InputOTPGroup>
                </InputOTP>
                <FieldError />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={confirmMutation.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={confirmMutation.isPending || totpCode.length < 6}
              >
                {confirmMutation.isPending && <Spinner />}
                Confirm & Enable MFA
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
