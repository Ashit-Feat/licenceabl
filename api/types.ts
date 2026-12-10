export type UserTypes = {
  id: string
  name: string
  logo: string | File
  role: "Admin" | "Client" | "Viewer"
  createdAt?: string
  updatedAt?: string
}

export type ProductTypes = {
  id: string
  name: string
  logo: string | File
  description: string
  version: string
  status: "Active" | "Archived" | "Stopped" | "Development"
  createdAt?: string
  updatedAt?: string
  updatedBy?: string
}

export type ClientTypes = {
  id: string
  name: string
  logo: string | File
  email: string
  phone?: string
  industry: string
  status: "Active" | "Inactive" | "Onboarding"
  createdAt?: string
  updatedAt?: string
  updatedBy?: string
}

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

export type IssuedLicenceTypes = {
  id: string
  name: string
  remark?: string
  client: ClientTypes
  product: ProductTypes
  licence: LicenceTypes
  issuedAt: string
  expiresAt: string
  status: "Active" | "Expired" | "Revoked"
  createdAt?: string
  updatedAt?: string
  updatedBy?: string
}

export type DashboardTypes = {
  cards: {
    lable: string
    value: string
    items: {
      id: string
      name: string
      logo: string | File
    }[]
  }[]
  issuedLicences: IssuedLicenceTypes[]
}
