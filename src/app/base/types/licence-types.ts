export type LicenceTypes = {
  id: string
  name: string
  logo: string
  description: string
  price: number
  billingCycle: "Monthly" | "Yearly"
  features: string[]
  status: "Active" | "Inactive"
}
