import { NavLink } from "react-router-dom"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { cn } from "cn"
import { useIsPathActive } from "../../hook/use-is-path-active"
import type { SidebarMenuIteamType } from "../../types/comman"

export function SidebarNavItem({ menu }: { menu: SidebarMenuIteamType }) {
  const isActive = useIsPathActive(menu.to)

  return (
    <SidebarMenuItem className="pl-3">
      <NavLink to={menu.to} tabIndex={-1}>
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
}
