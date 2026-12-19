import { BASE_ROUTE } from "@/app/base/const/route"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { applyFormApiErrors } from "@/lib/api-error"
import { cn } from "cn"
import { useForm } from "react-hook-form"
import { useLocation, useNavigate } from "react-router-dom"
import { AUTH_ROUTE } from "../../const/route"
import { useLogin } from "../../hook/use-auth"

interface LoginFormValues {
  email: string
  password: string
}

interface LoginLocationState {
  from?: { pathname?: string; search?: string }
  passwordResetSuccess?: boolean
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LoginLocationState | null) ?? null
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(
      { email: values.email.trim(), password: values.password },
      {
        onSuccess: (res) => {
          if (res.mfa_required) {
            navigate(AUTH_ROUTE.mfaVerify, { replace: true })
            return
          }
          if (res.password_change_required) {
            navigate(AUTH_ROUTE.changePassword, { replace: true })
            return
          }
          const redirectTo = state?.from?.pathname
            ? `${state.from.pathname}${state.from.search ?? ""}`
            : BASE_ROUTE.base
          navigate(redirectTo, { replace: true })
        },
        onError: (err) => {
          applyFormApiErrors(err, setError, ["email", "password"])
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
          <h1 className="text-2xl font-bold">Sign in to Agentabl Licensing</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your staff credentials to access the licensing control plane
          </p>
        </div>

        {state?.passwordResetSuccess && (
          <div
            role="status"
            className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm"
          >
            Password set successfully. Sign in with your new password.
          </div>
        )}

        <FormErrorAlert error={loginMutation.error} />

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="staff@agentabl.com"
            {...register("email", {
              required: "Email is required",
            })}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            {...register("password", {
              required: "Password is required",
            })}
          />
          <FieldError errors={[errors.password]} />
        </Field>

        <Field>
          <Button type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending && <Spinner />}
            Sign in
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
