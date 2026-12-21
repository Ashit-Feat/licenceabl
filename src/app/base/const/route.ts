const BASE = "/base"

export const BASE_ROUTE = {
  base: BASE,
  client: `${BASE}/client`,
  clientDetail: (id?: string) => `${BASE}/client/${id || ":id"}`,
  plans: `${BASE}/plans`,
  planDetail: (id?: string) => `${BASE}/plans/${id || ":id"}`,
  licence: `${BASE}/licence`,
  licenceDetail: (id?: string) => `${BASE}/licence/${id || ":id"}`,
  installations: `${BASE}/installations`,
  signing: `${BASE}/signing`,
  catalog: `${BASE}/catalog`,
  audit: `${BASE}/audit`,
  staff: `${BASE}/staff`,
  // Legacy routes kept temporarily until mock pages are fully replaced
  product: `${BASE}/product`,
  productDetail: (id?: string) => `${BASE}/product/${id || ":id"}`,
  issuedLicences: `${BASE}/issued-licences`,
  issuedLicenceDetail: (id?: string) =>
    `${BASE}/issued-licences/${id || ":id"}`,
} as const
