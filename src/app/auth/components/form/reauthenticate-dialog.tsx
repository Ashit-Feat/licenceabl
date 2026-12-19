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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { LICENSING_ERROR_CODES } from "@/lib/api-error"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useAuth, useReauthenticate } from "../../hook/use-auth"

interface ReauthenticateDialogProps {
  open: boolean
  onResult: (success: boolean) => void
}

interface ReauthFormValues {
  password: string
  mfa_code: string
}

export function ReauthenticateDialog({
  open,
  onResult,
}: ReauthenticateDialogProps) {
  const { user } = useAuth()
  const reauthMutation = useReauthenticate()
  const [requireMfaInput, setRequireMfaInput] = useState(
    Boolean(user?.mfa_enabled)
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReauthFormValues>({
    defaultValues: { password: "", mfa_code: "" },
  })

  const onSubmit = (values: ReauthFormValues) => {
    reauthMutation.mutate(
      {
        password: values.password,
        mfa_code: values.mfa_code.trim() ? values.mfa_code.trim() : null,
      },
      {
        onSuccess: () => onResult(true),
        onError: (err) => {
          if (err.code === LICENSING_ERROR_CODES.MFA_REQUIRED) {
            setRequireMfaInput(true)
          }
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !reauthMutation.isPending) {
          onResult(false)
        }
      }}
    >
      <DialogContent showCloseButton={!reauthMutation.isPending}>
        <DialogHeader>
          <DialogTitle>Confirm your identity</DialogTitle>
          <DialogDescription>
            This privileged action requires recent password verification
            {requireMfaInput ? " and an authenticator code" : ""}.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FieldGroup className="gap-4">
            <FormErrorAlert error={reauthMutation.error} />

            <Field>
              <FieldLabel htmlFor="reauth-password">Password</FieldLabel>
              <Input
                id="reauth-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your current password"
                {...register("password", {
                  required: "Password is required",
                })}
              />
              <FieldError errors={[errors.password]} />
            </Field>

            {requireMfaInput && (
              <Field>
                <FieldLabel htmlFor="reauth-mfa">
                  Authenticator Code
                </FieldLabel>
                <Input
                  id="reauth-mfa"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="6-digit TOTP code"
                  maxLength={16}
                  {...register("mfa_code", {
                    required: "Authenticator code is required",
                    minLength: {
                      value: 6,
                      message: "Enter at least 6 characters",
                    },
                  })}
                />
                <FieldError errors={[errors.mfa_code]} />
              </Field>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={reauthMutation.isPending}
              onClick={() => onResult(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={reauthMutation.isPending}>
              {reauthMutation.isPending && <Spinner />}
              Verify & Continue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
