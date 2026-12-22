export const productQueryKey = {
  all: (query?: Record<string, any>) => ["products", query],
  detail: (id: string) => ["product", id],
}

export const catalogQueryKey = {
  all: () => ["catalog"] as const,
  entitlements: () => ["catalog", "entitlements"] as const,
  countingRules: () => ["catalog", "counting-rules"] as const,
  lifecycleMatrix: () => ["catalog", "lifecycle-matrix"] as const,
  enforcementInventory: () => ["catalog", "enforcement-inventory"] as const,
}

export const staffQueryKey = {
  all: () => ["staff"] as const,
  list: () => ["staff", "users"] as const,
}

export const customerQueryKey = {
  all: () => ["customers"] as const,
  options: () => ["customers", "options"] as const,
  list: (params?: Record<string, unknown>) =>
    ["customers", "list", params] as const,
  detail: (customerId: string) => ["customers", "detail", customerId] as const,
  contacts: (customerId: string, includeInactive?: boolean) =>
    ["customers", "contacts", customerId, includeInactive] as const,
  agreements: (customerId: string) =>
    ["customers", "agreements", customerId] as const,
  licenses: (customerId: string, params?: Record<string, unknown>) =>
    ["customers", "licenses", customerId, params] as const,
}

export const installationQueryKey = {
  all: () => ["installations"] as const,
  list: (params?: Record<string, unknown>) =>
    ["installations", "list", params] as const,
  detail: (installationId: string) =>
    ["installations", "detail", installationId] as const,
  authorizations: (installationId: string) =>
    ["installations", "authorizations", installationId] as const,
}

export const planQueryKey = {
  all: () => ["plans"] as const,
  list: (params?: Record<string, unknown>) => ["plans", "list", params] as const,
  detail: (planId: string) => ["plans", "detail", planId] as const,
  drafts: (planId: string) => ["plans", "drafts", planId] as const,
  versions: (planId: string) => ["plans", "versions", planId] as const,
  versionDetail: (planId: string, version: number) =>
    ["plans", "version-detail", planId, version] as const,
}

export const licenseQueryKey = {
  all: () => ["licenses"] as const,
  list: (params?: Record<string, unknown>) =>
    ["licenses", "list", params] as const,
  detail: (licenseId: string) => ["licenses", "detail", licenseId] as const,
  drafts: (licenseId: string) => ["licenses", "drafts", licenseId] as const,
  revisions: (licenseId: string) =>
    ["licenses", "revisions", licenseId] as const,
  artifacts: (licenseId: string) =>
    ["licenses", "artifacts", licenseId] as const,
}

export const signingQueryKey = {
  all: () => ["signing"] as const,
  keys: () => ["signing", "keys"] as const,
}

export const auditQueryKey = {
  list: (params?: Record<string, unknown>) =>
    ["audit", "list", params] as const,
}
