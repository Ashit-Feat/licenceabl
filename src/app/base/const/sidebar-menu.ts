import { LICENSING_PERMISSION } from "@/lib/permissions"
import {
  ClipboardTextIcon,
  CreditCardIcon,
  HardDrivesIcon,
  KeyIcon,
  LayoutIcon,
  PackageIcon,
  UserGearIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import type { SidebarMenuItemType } from "../types/common"
import { BASE_ROUTE } from "./route"

export const SIDEBAR_BASE_MENU: SidebarMenuItemType[] = [
  {
    name: "Dashboard",
    to: BASE_ROUTE.base,
    icon: LayoutIcon,
  },
  {
    name: "Customers",
    to: BASE_ROUTE.client,
    icon: UsersIcon,
    permission: LICENSING_PERMISSION.CUSTOMERS_READ,
  },
  {
    name: "Plans",
    to: BASE_ROUTE.plans,
    icon: PackageIcon,
    permission: LICENSING_PERMISSION.PLANS_READ,
  },
  {
    name: "Licenses",
    to: BASE_ROUTE.licenses,
    icon: CreditCardIcon,
    permission: LICENSING_PERMISSION.LICENSES_READ,
  },
]

export const SIDEBAR_LICENSING_MENU: SidebarMenuItemType[] = [
  {
    name: "Installations",
    to: BASE_ROUTE.installations,
    icon: HardDrivesIcon,
    permission: LICENSING_PERMISSION.INSTALLATIONS_READ,
  },
  {
    name: "Signing & Keys",
    to: BASE_ROUTE.signing,
    icon: KeyIcon,
    permission: LICENSING_PERMISSION.SIGNING_ARTIFACTS_READ,
  },
]

export const SIDEBAR_GOVERNANCE_MENU: SidebarMenuItemType[] = [
  {
    name: "Audit Logs",
    to: BASE_ROUTE.audit,
    icon: ClipboardTextIcon,
    permission: LICENSING_PERMISSION.AUDIT_READ,
  },
  {
    name: "Staff Users",
    to: BASE_ROUTE.staff,
    icon: UserGearIcon,
    permission: LICENSING_PERMISSION.STAFF_READ,
  },
]
