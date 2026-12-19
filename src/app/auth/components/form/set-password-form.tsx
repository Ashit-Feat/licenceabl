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
import { Spinner } from "@/components/ui/spinner"
import { applyFormApiErrors } from "@/lib/api-error"
import { cn } from "cn"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { AUTH_ROUTE } from "../../const/route"
import { useCompletePasswordReset } from "../../hook/use-auth"

interface SetPasswordFormValues {
  new_password: string
  confirm_password: string
}

export function SetPasswordForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = (searchParams.get("token") ?? "").trim()
  const resetMutation = useCompletePasswordReset()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SetPasswordFormValues>({
    defaultValues: { new_password: "", confirm_password: "" },
  })

  const hasValidToken = token.length >= 16

  const onSubmit = (values: SetPasswordFormValues) => {
    if (!hasValidToken) {
      return
    }
    resetMutation.mutate(
      { token, new_password: values.new_password },
      {
        onSuccess: () => {
          navigate(AUTH_ROUTE.login, {
            replace: true,
            state: { passwordResetSuccess: true },
          })
        },
        onError: (err) => {
          applyFormApiErrors(err, setError, ["new_password"])
        },
      }
    )
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Set your password</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Create a strong password (at least 12 characters) for your Agentabl
            staff account
          </p>
        </div>

        {!hasValidToken && (
          <FormErrorAlert message="Missing or invalid password setup token. Open the full link provided by your administrator." />
        )}

        <FormErrorAlert error={resetMutation.error} />

        <Field>
          <FieldLabel htmlFor="set-new-password">New Password</FieldLabel>
          <Input
            id="set-new-password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 12 characters"
            disabled={!hasValidToken}
            {...register("new_password", {
              required: "New password is required",
              minLength: {
                value: 12,
                message: "Password must be at least 12 characters",
              },
              maxLength: {
                value: 256,
                message: "Password must be at most 256 characters",
              },
            })}
          />
          <FieldError errors={[errors.new_password]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="set-confirm-password">
            Confirm Password
          </FieldLabel>
          <Input
            id="set-confirm-password"
            type="password"
            autoComplete="new-password"
            disabled={!hasValidToken}
            {...register("confirm_password", {
              required: "Please confirm your password",
              validate: (value, formValues) =>
                value === formValues.new_password || "Passwords do not match",
            })}
          />
          <FieldError errors={[errors.confirm_password]} />
        </Field>

        <Field>
          <Button
            type="submit"
            disabled={!hasValidToken || resetMutation.isPending}
          >
            {resetMutation.isPending && <Spinner />}
            Save Password
          </Button>
        </Field>

        <Field>
          <FieldDescription className="text-center">
            <Link
              to={AUTH_ROUTE.login}
              className="underline underline-offset-4"
            >
              Back to sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
