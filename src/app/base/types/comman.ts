import type { Icon } from "@phosphor-icons/react"

export type SidebarMenuIteamType = {
  name: string
  to: string
  icon: Icon
}

export type SearchSelectIteamType = {
  value: string
  lable: string
  description?: string
  logo?: string
}
