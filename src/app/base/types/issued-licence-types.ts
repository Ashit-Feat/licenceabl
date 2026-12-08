export type IssuedLicenceTypes<C, P, L> = {
  id: string
  remark?: string
  client: C
  product: P
  licence: L
  issuedAt: string
  expiresAt: string
  status: "Active" | "Expired" | "Revoked"
}
