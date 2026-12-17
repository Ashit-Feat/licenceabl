export type DashboardCardItemTypes = {
  id: string
  name: string
  logo: string | File
}

export type DashboardCardTypes = {
  label: string
  value: string
  items: DashboardCardItemTypes[]
}

export type DashboardTypes = {
  cards: DashboardCardTypes[]
}
