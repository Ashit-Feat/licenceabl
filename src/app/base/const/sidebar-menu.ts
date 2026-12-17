import {
  CreditCardIcon,
  SealCheckIcon,
  LayoutIcon,
  SquaresFourIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { BASE_ROUTE } from "./route"
import type { SidebarMenuItemType } from "../types/common"

export const SIDEBAR_BASE_MENU: SidebarMenuItemType[] = [
  {
    name: "Dashboard",
    to: BASE_ROUTE.base,
    icon: LayoutIcon,
  },
  {
    name: "Products",
    to: BASE_ROUTE.product,
    icon: SquaresFourIcon,
  },
  {
    name: "Clients",
    to: BASE_ROUTE.client,
    icon: UsersIcon,
  },
  {
    name: "Licenses",
    to: BASE_ROUTE.licence,
    icon: CreditCardIcon,
  },
]

export const SIDEBAR_LICENSING_MENU: SidebarMenuItemType[] = [
  {
    name: "Issued Licenses",
    to: BASE_ROUTE.issuedLicences,
    icon: SealCheckIcon,
  },
]
