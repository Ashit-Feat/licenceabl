import { BASE_ROUTE } from "@/app/base/const/route"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "cn"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { AUTH_ROUTE } from "../../const/route"
import { useAuth, useVerifyMfaChallenge } from "../../hook/use-auth"

export function MfaVerifyForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const navigate = useNavigate()
  const { clearAuthState } = useAuth()
  const verifyMutation = useVerifyMfaChallenge()

  const [useRecovery, setUseRecovery] = useState(false)
  const [totpCode, setTotpCode] = useState("")
  const [recoveryCode, setRecoveryCode] = useState("")
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setValidationError(null)

    const trimmedTotp = totpCode.trim()
    const trimmedRecovery = recoveryCode.trim()

    if (useRecovery && trimmedRecovery.length < 6) {
      setValidationError("Enter a valid recovery code.")
      return
    }
    if (!useRecovery && trimmedTotp.length < 6) {
      setValidationError("Enter the 6-digit authenticator code.")
      return
    }

    verifyMutation.mutate(
      useRecovery
        ? { recovery_code: trimmedRecovery, code: null }
        : { code: trimmedTotp, recovery_code: null },
      {
        onSuccess: (res) => {
          if (res.password_change_required) {
            navigate(AUTH_ROUTE.changePassword, { replace: true })
            return
          }
          navigate(BASE_ROUTE.base, { replace: true })
        },
      }
    )
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Two-factor verification</h1>
          <p className="text-sm text-balance text-muted-foreground">
            {useRecovery
              ? "Enter one of your single-use recovery codes"
              : "Enter the 6-digit code from your authenticator app"}
          </p>
        </div>

        <FormErrorAlert
          error={verifyMutation.error}
          message={validationError}
        />

        {useRecovery ? (
          <Field>
            <FieldLabel htmlFor="recovery-code">Recovery Code</FieldLabel>
            <Input
              id="recovery-code"
              type="text"
              placeholder="xxxxxxxx-xxxxxxxx"
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value)}
              autoFocus
            />
            <FieldError />
          </Field>
        ) : (
          <Field>
            <FieldLabel htmlFor="mfa-totp">Authenticator Code</FieldLabel>
            <InputOTP
              id="mfa-totp"
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              value={totpCode}
              onChange={setTotpCode}
              autoFocus
            >
              <InputOTPGroup className="w-full justify-between">
                <InputOTPSlot className="size-12 rounded-lg border" index={0} />
                <InputOTPSlot className="size-12 rounded-lg border" index={1} />
                <InputOTPSlot className="size-12 rounded-lg border" index={2} />
                <InputOTPSlot className="size-12 rounded-lg border" index={3} />
                <InputOTPSlot className="size-12 rounded-lg border" index={4} />
                <InputOTPSlot className="size-12 rounded-lg border" index={5} />
              </InputOTPGroup>
            </InputOTP>
            <FieldError />
          </Field>
        )}

        <Field>
          <Button type="submit" disabled={verifyMutation.isPending}>
            {verifyMutation.isPending && <Spinner />}
            Verify & Continue
          </Button>
        </Field>

        <Field>
          <FieldDescription className="flex flex-col items-center gap-2 text-center">
            <button
              type="button"
              className="underline underline-offset-4 hover:text-foreground"
              onClick={() => {
                setValidationError(null)
                verifyMutation.reset()
                setUseRecovery((prev) => !prev)
              }}
            >
              {useRecovery
                ? "Use 6-digit authenticator code instead"
                : "Use a recovery code instead"}
            </button>
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
              onClick={() => {
                clearAuthState()
                navigate(AUTH_ROUTE.login, { replace: true })
              }}
            >
              Back to sign in
            </button>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
