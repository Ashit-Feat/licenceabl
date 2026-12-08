export type DashboardCardItemTypes = {
  id: string
  name: string
  logo: string
}

export type DashboardCardTypes = {
  lable: string
  value: string
  items: DashboardCardItemTypes[]
}

export type DashboardTypes = {
  cards: DashboardCardTypes[]
}
