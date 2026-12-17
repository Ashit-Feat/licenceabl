import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "./components/navigation/app-sidebar"
import { Outlet } from "react-router-dom"
import { AppTopbar } from "./components/navigation/app-topbar"
import { BreadcrumbProvider } from "./provider/breadcrumb-provider"

export default function BaseLayout() {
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
