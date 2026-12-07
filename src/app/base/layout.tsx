import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "./components/navigation/app-sidebar"
import { Outlet } from "react-router-dom"
import { AppTopbar } from "./components/navigation/app-topbar"

export default function BaseLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <AppTopbar />
        <div className="min-h-0 w-full flex-1 overflow-auto">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  )
}
