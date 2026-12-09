import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar"
import {
  SIDEBAR_BASE_MENU,
  SIDEBAR_LICENSING_MENU,
} from "../../const/sidebar-menu"
import { AppLogo } from "@/components/shared/app-logo"
import { NavUser } from "../shared/nav-user"
import { SidebarNavItem } from "../shared/sidebar-nav-item"

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="flex h-14 justify-center border-b">
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="gap-1">
          <SidebarGroupLabel>Base Menu</SidebarGroupLabel>
          {SIDEBAR_BASE_MENU.map((menu) => (
            <SidebarNavItem key={menu?.to} menu={menu} />
          ))}
        </SidebarGroup>
        <SidebarGroup className="gap-1">
          <SidebarGroupLabel>Licensing</SidebarGroupLabel>
          {SIDEBAR_LICENSING_MENU.map((menu) => (
            <SidebarNavItem key={menu?.to} menu={menu} />
          ))}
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
