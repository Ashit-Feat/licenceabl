import { SetPasswordForm } from "../components/form/set-password-form"
import { AuthHeader } from "../components/shared/auth-header"

export function SetPasswordPage() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <AuthHeader />
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <SetPasswordForm />
        </div>
      </div>
    </div>
  )
}
