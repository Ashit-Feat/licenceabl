import { MfaVerifyForm } from "../components/form/mfa-verify-form"
import { AuthHeader } from "../components/shared/auth-header"

export function MfaVerifyPage() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <AuthHeader />
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <MfaVerifyForm />
        </div>
      </div>
    </div>
  )
}
