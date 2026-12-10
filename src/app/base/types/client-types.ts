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

export type ClientFormTypes = Pick<
  ClientTypes,
  "name" | "email" | "logo" | "phone" | "industry" | "status"
>
