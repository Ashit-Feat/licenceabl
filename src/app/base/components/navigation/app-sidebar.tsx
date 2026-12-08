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
import {
  SIDEBAR_BASE_MENU,
  SIDEBAR_LICENSING_MENU,
} from "../../const/sidebar-menu"
import { cn } from "cn"
import { NavLink, useLocation } from "react-router-dom"
import { AppLogo } from "@/components/shared/app-logo"
import { NavUser } from "../shared/nav-user"

export function AppSidebar() {
  const location = useLocation()

  return (
    <Sidebar>
      <SidebarHeader className="flex h-14 justify-center border-b">
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="gap-1">
          <SidebarGroupLabel>Base Menu</SidebarGroupLabel>
          {SIDEBAR_BASE_MENU.map((menu) => {
            const isActive = menu.to == location.pathname
            return (
              <SidebarMenuItem className="pl-3" key={menu.name}>
                <NavLink to={menu.to}>
                  <SidebarMenuButton
                    className={cn(
                      isActive
                        ? "pointer-events-none bg-primary text-primary-foreground"
                        : "",
                      "h-9"
                    )}
                  >
                    <menu.icon weight="bold" size={22} /> {menu.name}
                  </SidebarMenuButton>
                </NavLink>
              </SidebarMenuItem>
            )
          })}
        </SidebarGroup>
        <SidebarGroup className="gap-1">
          <SidebarGroupLabel>Licensing</SidebarGroupLabel>
          {SIDEBAR_LICENSING_MENU.map((menu) => {
            const isActive = menu.to == location.pathname
            return (
              <SidebarMenuItem className="pl-3" key={menu.name}>
                <NavLink to={menu.to}>
                  <SidebarMenuButton
                    className={cn(
                      isActive
                        ? "pointer-events-none bg-primary text-primary-foreground"
                        : "",
                      "h-9"
                    )}
                  >
                    <menu.icon weight="bold" size={22} /> {menu.name}
                  </SidebarMenuButton>
                </NavLink>
              </SidebarMenuItem>
            )
          })}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            avatar: "https://me.fluoce.com/favicon.svg",
            email: "mulaniashit@gmail.com",
            name: "Ashit Mulani",
          }}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
