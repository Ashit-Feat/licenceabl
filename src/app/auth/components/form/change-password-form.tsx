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
import { Spinner } from "@/components/ui/spinner"
import { applyFormApiErrors } from "@/lib/api-error"
import { cn } from "cn"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { AUTH_ROUTE } from "../../const/route"
import { useAuth, useChangePassword, useLogout } from "../../hook/use-auth"

interface ChangePasswordFormValues {
  current_password: string
  new_password: string
  confirm_password: string
}

export function ChangePasswordForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const navigate = useNavigate()
  const { authPhase } = useAuth()
  const changePasswordMutation = useChangePassword()
  const logoutMutation = useLogout()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  })

  const isForced = authPhase === "password_change_required"

  const onSubmit = (values: ChangePasswordFormValues) => {
    changePasswordMutation.mutate(
      {
        current_password: values.current_password,
        new_password: values.new_password,
      },
      {
        onSuccess: () => {
          navigate(BASE_ROUTE.base, { replace: true })
        },
        onError: (err) => {
          applyFormApiErrors(err, setError, [
            "current_password",
            "new_password",
          ])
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
          <h1 className="text-2xl font-bold">Change password</h1>
          <p className="text-sm text-balance text-muted-foreground">
            {isForced
              ? "You must set a new password before accessing licensing tools."
              : "Update your staff account password."}
          </p>
        </div>

        <FormErrorAlert error={changePasswordMutation.error} />

        <Field>
          <FieldLabel htmlFor="current_password">Current Password</FieldLabel>
          <Input
            id="current_password"
            type="password"
            autoComplete="current-password"
            {...register("current_password", {
              required: "Current password is required",
            })}
          />
          <FieldError errors={[errors.current_password]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="new_password">New Password</FieldLabel>
          <Input
            id="new_password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 12 characters"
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
          <FieldLabel htmlFor="confirm_password">
            Confirm New Password
          </FieldLabel>
          <Input
            id="confirm_password"
            type="password"
            autoComplete="new-password"
            {...register("confirm_password", {
              required: "Please confirm your new password",
              validate: (value, formValues) =>
                value === formValues.new_password || "Passwords do not match",
            })}
          />
          <FieldError errors={[errors.confirm_password]} />
        </Field>

        <Field>
          <Button type="submit" disabled={changePasswordMutation.isPending}>
            {changePasswordMutation.isPending && <Spinner />}
            Update Password
          </Button>
        </Field>

        <Field>
          <FieldDescription className="text-center">
            {isForced ? (
              <button
                type="button"
                className="underline underline-offset-4 hover:text-foreground"
                disabled={logoutMutation.isPending}
                onClick={() => {
                  logoutMutation.mutate(undefined, {
                    onSettled: () => navigate(AUTH_ROUTE.login, { replace: true }),
                  })
                }}
              >
                Sign out instead
              </button>
            ) : (
              <button
                type="button"
                className="underline underline-offset-4 hover:text-foreground"
                onClick={() => navigate(BASE_ROUTE.base)}
              >
                Return to dashboard
              </button>
            )}
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
