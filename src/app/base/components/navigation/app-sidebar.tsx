import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { SIDEBAR_MENU } from "../../const/sidebar-menu"
import { cn } from "cn"

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="h-14 border-b">
        <img src="/logo.svg" alt="Feat Licensing" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="gap-1">
          <SidebarGroupLabel>Base Menu</SidebarGroupLabel>
          {SIDEBAR_MENU.map((menu) => (
            <SidebarMenuItem className="pl-3" key={menu.name}>
              <SidebarMenuButton
                className={cn(
                  menu.isActive()
                    ? "pointer-events-none bg-primary text-white"
                    : "",
                  "h-10"
                )}
              >
                <menu.icon weight="bold" size={22} /> {menu.name}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}
