import type { Icon } from "@phosphor-icons/react"

export type ResType<T> = {
  statusCode: number
  success: boolean
  message: string
  data: T
}

export type SidebarMenuItemType = {
  name: string
  to: string
  icon: Icon
}

export type SearchSelectItemType<T extends string = string> = {
  value: T
  label: string
  description?: string
  logo?: string
}
