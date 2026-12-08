import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "./components/navigation/app-sidebar"
import { Outlet } from "react-router-dom"
import { AppTopbar } from "./components/navigation/app-topbar"

export default function BaseLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex h-svh min-w-0 flex-1 flex-col overflow-hidden">
        <AppTopbar />
        <div className="min-h-0 min-w-0 flex-1 overflow-auto p-6 sm:p-8">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  )
}
