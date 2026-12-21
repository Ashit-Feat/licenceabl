import { useAuth } from "@/app/auth/hook/use-auth"
import { AppLogo } from "@/components/shared/app-logo"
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
  SIDEBAR_GOVERNANCE_MENU,
  SIDEBAR_LICENSING_MENU,
} from "../../const/sidebar-menu"
import type { SidebarMenuItemType } from "../../types/common"
import { NavUser } from "../shared/nav-user"
import { SidebarNavItem } from "../shared/sidebar-nav-item"

export function AppSidebar() {
  const { hasPermission } = useAuth()

  const filterVisible = (items: SidebarMenuItemType[]) =>
    items.filter((item) => !item.permission || hasPermission(item.permission))

  const baseItems = filterVisible(SIDEBAR_BASE_MENU)
  const licensingItems = filterVisible(SIDEBAR_LICENSING_MENU)
  const governanceItems = filterVisible(SIDEBAR_GOVERNANCE_MENU)

  return (
    <Sidebar>
      <SidebarHeader className="flex h-14 justify-center border-b px-4">
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        {baseItems.length > 0 && (
          <SidebarGroup className="gap-1">
            <SidebarGroupLabel>Licensing</SidebarGroupLabel>
            {baseItems.map((menu) => (
              <SidebarNavItem key={menu.to} menu={menu} />
            ))}
          </SidebarGroup>
        )}
        {licensingItems.length > 0 && (
          <SidebarGroup className="gap-1">
            <SidebarGroupLabel>Deployments &amp; Signing</SidebarGroupLabel>
            {licensingItems.map((menu) => (
              <SidebarNavItem key={menu.to} menu={menu} />
            ))}
          </SidebarGroup>
        )}
        {governanceItems.length > 0 && (
          <SidebarGroup className="gap-1">
            <SidebarGroupLabel>Governance &amp; Admin</SidebarGroupLabel>
            {governanceItems.map((menu) => (
              <SidebarNavItem key={menu.to} menu={menu} />
            ))}
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
