import {
  CreditCardIcon,
  LayoutIcon,
  SquaresFourIcon,
  UsersIcon,
} from "@phosphor-icons/react"

export const SIDEBAR_MENU = [
  {
    name: "Dashboard",
    to: "",
    icon: LayoutIcon,
    isActive: (): boolean => false,
  },
  {
    name: "Products",
    to: "",
    icon: SquaresFourIcon,
    isActive: (): boolean => true,
  },
  {
    name: "Clients",
    to: "",
    icon: UsersIcon,
    isActive: (): boolean => false,
  },
  {
    name: "Licences",
    to: "",
    icon: CreditCardIcon,
    isActive: (): boolean => false,
  },
]
