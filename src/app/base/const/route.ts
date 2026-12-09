const BASE = "/base"

export const BASE_ROUTE = {
  base: BASE,
  product: `${BASE}/product`,
  client: `${BASE}/client`,
  licence: `${BASE}/licence`,
  issuedLicences: `${BASE}/issued-licences`,
  productDetail: (id?: string) => `${BASE}/product/${id || ":id"}`,
  clientDetail: (id?: string) => `${BASE}/client/${id || ":id"}`,
  licenceDetail: (id?: string) => `${BASE}/licence/${id || ":id"}`,
  issuedLicenceDetail: (id?: string) =>
    `${BASE}/issued-licences/${id || ":id"}`,
}
