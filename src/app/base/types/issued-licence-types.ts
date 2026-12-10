import type { ClientTypes } from "./client-types"
import type { LicenceTypes } from "./licence-types"
import type { ProductTypes } from "./product-types"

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

export type IssuedLicenceFormTypes = Pick<
  IssuedLicenceTypes,
  "name" | "remark" | "expiresAt" | "issuedAt" | "status"
> & {
  clientId: string
  productId: string
  licenceId: string
}
