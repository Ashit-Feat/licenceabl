"use client"

import { AUTH_ROUTE } from "@/app/auth/const/route"
import { useAuth, useLogout, useLogoutAll } from "@/app/auth/hook/use-auth"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  DotsThreeOutlineVerticalIcon,
  KeyIcon,
  ShieldCheckIcon,
  SignOutIcon,
} from "@phosphor-icons/react"
import { useNavigate } from "react-router-dom"

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || "ST"
}

export function NavUser() {
  const { isMobile } = useSidebar()
  const navigate = useNavigate()
  const { user, identity, openMfaEnrollment } = useAuth()
  const logoutMutation = useLogout()
  const logoutAllMutation = useLogoutAll()

  const displayName = user?.display_name ?? "Staff Account"
  const subtitle =
    user?.email ?? identity?.groups.join(", ") ?? identity?.subject ?? ""
  const initials = getInitials(user?.display_name ?? user?.email ?? "ST")
  const isBusy = logoutMutation.isPending || logoutAllMutation.isPending

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        navigate(AUTH_ROUTE.login, { replace: true })
      },
    })
  }

  const handleLogoutAll = () => {
    logoutAllMutation.mutate(undefined, {
      onSettled: () => {
        navigate(AUTH_ROUTE.login, { replace: true })
      },
    })
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarFallback className="rounded-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{displayName}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {subtitle}
                </span>
              </div>
              <DotsThreeOutlineVerticalIcon
                className="ml-auto"
                weight="fill"
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarFallback className="rounded-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{displayName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {subtitle}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={openMfaEnrollment}>
                <ShieldCheckIcon />
                {user?.mfa_enabled ? "Rotate MFA" : "Set Up MFA"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate(AUTH_ROUTE.changePassword)}
              >
                <KeyIcon />
                Change Password
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                variant="destructive"
                disabled={isBusy}
                onClick={handleLogout}
              >
                <SignOutIcon />
                Log out
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                disabled={isBusy}
                onClick={handleLogoutAll}
              >
                <SignOutIcon />
                Log out all sessions
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
