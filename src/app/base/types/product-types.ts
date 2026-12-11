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

export type ProductFormType = Pick<
  ProductTypes,
  "name" | "logo" | "description" | "version" | "status"
>

export type CreateProductPayloadType = {
  name: string
  description: string
  version: string
  status: ProductTypes["status"]
  logo?: File | string
}

export type UpdateProductPayloadType = {
  name?: string
  description?: string
  version?: string
  status?: ProductTypes["status"]
  logo?: File | string
}
