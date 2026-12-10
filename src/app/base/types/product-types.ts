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
