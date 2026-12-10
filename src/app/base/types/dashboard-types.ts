export type DashboardCardItemTypes = {
  id: string
  name: string
  logo: string | File
}

export type DashboardCardTypes = {
  lable: string
  value: string
  items: DashboardCardItemTypes[]
}

export type DashboardTypes = {
  cards: DashboardCardTypes[]
}
