import { MfaVerifyForm } from "../components/form/mfa-verify-form"
import { AuthHeader } from "../components/shared/auth-header"

export function MfaVerifyPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-6">
      <AuthHeader />
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-sm">
          <MfaVerifyForm />
        </div>
      </div>
    </div>
  )
}
