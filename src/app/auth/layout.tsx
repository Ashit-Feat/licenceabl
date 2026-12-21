import { BASE_ROUTE } from "@/app/base/const/route"
import { Spinner } from "@/components/ui/spinner"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { AUTH_ROUTE } from "./const/route"
import { useAuth } from "./hook/use-auth"

export default function AuthLayout() {
  const { authPhase } = useAuth()
  const location = useLocation()
  const path = location.pathname

  if (authPhase === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (path !== AUTH_ROUTE.setPassword) {
    if (authPhase === "authenticated" && path !== AUTH_ROUTE.changePassword) {
      return <Navigate to={BASE_ROUTE.base} replace />
    }
    if (authPhase === "mfa_pending" && path !== AUTH_ROUTE.mfaVerify) {
      return <Navigate to={AUTH_ROUTE.mfaVerify} replace />
    }
    if (
      authPhase === "password_change_required" &&
      path !== AUTH_ROUTE.changePassword
    ) {
      return <Navigate to={AUTH_ROUTE.changePassword} replace />
    }
    if (
      authPhase === "unauthenticated" &&
      (path === AUTH_ROUTE.mfaVerify || path === AUTH_ROUTE.changePassword)
    ) {
      return <Navigate to={AUTH_ROUTE.login} replace />
    }
  }

  return (
    <div className="flex min-h-svh w-full flex-col">
      <Outlet />
    </div>
  )
}
