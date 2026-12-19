import { AUTH_ROUTE } from "@/app/auth/const/route"
import { useAuth } from "@/app/auth/hook/use-auth"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { AppSidebar } from "./components/navigation/app-sidebar"
import { AppTopbar } from "./components/navigation/app-topbar"
import { BreadcrumbProvider } from "./provider/breadcrumb-provider"

export default function BaseLayout() {
  const { authPhase } = useAuth()
  const location = useLocation()

  if (authPhase === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (authPhase === "unauthenticated") {
    return (
      <Navigate to={AUTH_ROUTE.login} state={{ from: location }} replace />
    )
  }

  if (authPhase === "mfa_pending") {
    return <Navigate to={AUTH_ROUTE.mfaVerify} replace />
  }

  if (authPhase === "password_change_required") {
    return <Navigate to={AUTH_ROUTE.changePassword} replace />
  }

  return (
    <BreadcrumbProvider>
      <SidebarProvider>
        <AppSidebar />
        <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
          <AppTopbar />
          <div className="flex min-h-0 min-w-0 flex-1 justify-center overflow-auto p-6 sm:p-8">
            <div className="w-full max-w-350">
              <Outlet />
            </div>
          </div>
        </main>
      </SidebarProvider>
    </BreadcrumbProvider>
  )
}
