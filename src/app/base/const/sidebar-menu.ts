import {
  CreditCardIcon,
  HandDepositIcon,
  LayoutIcon,
  SquaresFourIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { BASE_ROUTE } from "./route"
import type { SidebarMenuIteamType } from "../types/comman"

export const SIDEBAR_BASE_MENU: SidebarMenuIteamType[] = [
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
    name: "Licences",
    to: BASE_ROUTE.licence,
    icon: CreditCardIcon,
  },
]

export const SIDEBAR_LICENSING_MENU: SidebarMenuIteamType[] = [
  {
    name: "Issued Licences",
    to: BASE_ROUTE.issuedLicences,
    icon: HandDepositIcon,
  },
]
