const BASE = "/base"

export const BASE_ROUTE = {
  base: BASE,
  client: `${BASE}/client`,
  clientDetail: (id?: string) => `${BASE}/client/${id || ":id"}`,
  plans: `${BASE}/plans`,
  planDetail: (id?: string) => `${BASE}/plans/${id || ":id"}`,
  licenses: `${BASE}/licenses`,
  licenseDetail: (id?: string) => `${BASE}/licenses/${id || ":id"}`,
  installations: `${BASE}/installations`,
  signing: `${BASE}/signing`,
  catalog: `${BASE}/catalog`,
  audit: `${BASE}/audit`,
  staff: `${BASE}/staff`,
  // Legacy routes kept temporarily until mock pages are fully replaced
  product: `${BASE}/product`,
  productDetail: (id?: string) => `${BASE}/product/${id || ":id"}`,
  issuedLicenses: `${BASE}/issued-licenses`,
  issuedLicenseDetail: (id?: string) =>
    `${BASE}/issued-licenses/${id || ":id"}`,
} as const
