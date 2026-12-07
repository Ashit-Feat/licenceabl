import {
  CreditCardIcon,
  LayoutIcon,
  SquaresFourIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { BASE_ROUTE } from "./route"

export const SIDEBAR_MENU = [
  {
    name: "Dashboard",
    to: BASE_ROUTE.base,
    icon: LayoutIcon,
    isActive: (): boolean => false,
  },
  {
    name: "Products",
    to: BASE_ROUTE.product,
    icon: SquaresFourIcon,
    isActive: (): boolean => false,
  },
  {
    name: "Clients",
    to: BASE_ROUTE.client,
    icon: UsersIcon,
    isActive: (): boolean => false,
  },
  {
    name: "Licences",
    to: BASE_ROUTE.licence,
    icon: CreditCardIcon,
    isActive: (): boolean => false,
  },
]
