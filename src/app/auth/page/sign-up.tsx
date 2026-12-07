import { SignUpForm } from "../components/form/sign-up-form"
import { AuthHeader } from "../components/shared/auth-header"

export function SignUpPage() {
  return (
    <div className="flex flex-col gap-4 p-6 md:p-10">
      <AuthHeader />
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <SignUpForm />
        </div>
      </div>
    </div>
  )
}
