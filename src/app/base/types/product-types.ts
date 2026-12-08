export type ProductTypes = {
  id: string
  name: string
  logo: string
  description: string
  version: string
  status: "Active" | "Archived" | "Stopped" | "Development"
}
