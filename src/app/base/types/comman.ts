import type { Icon } from "@phosphor-icons/react"

export type SidebarMenuIteamType = {
  name: string
  to: string
  icon: Icon
}

export type SearchSelectIteamType<T extends string = string> = {
  value: T
  lable: string
  description?: string
  logo?: string
}
