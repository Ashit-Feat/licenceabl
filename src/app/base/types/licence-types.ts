export type LicenceTypes = {
  id: string
  name: string
  logo: string | File
  description: string
  price: number
  billingCycle: "Monthly" | "Yearly"
  features: string[]
  status: "Active" | "Inactive"
  createdAt?: string
  updatedAt?: string
  updatedBy?: string
}

export type LicenceFormTypes = Pick<
  LicenceTypes,
  | "name"
  | "logo"
  | "description"
  | "price"
  | "billingCycle"
  | "status"
  | "features"
>
