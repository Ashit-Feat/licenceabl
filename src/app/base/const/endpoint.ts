export const productEndpoint = {
  create: "/product",
  update: (id: string) => `/product/${id}`,
  delete: (id: string) => `/product/${id}`,
  getAll: "/product",
  getDetail: (id: string) => `/product/${id}`,
}

export const catalogEndpoint = {
  entitlements: "/catalog/entitlements",
  countingRules: "/catalog/counting-rules",
  lifecycleMatrix: "/catalog/lifecycle-matrix",
  enforcementInventory: "/catalog/enforcement-inventory",
} as const

export const staffEndpoint = {
  list: "/staff/users",
  create: "/staff/users",
  update: (userId: string) => `/staff/users/${userId}`,
  updateRoles: (userId: string) => `/staff/users/${userId}/roles`,
  issuePasswordReset: (userId: string) =>
    `/staff/users/${userId}/password-reset`,
  resendInvite: (userId: string) => `/staff/users/${userId}/resend-invite`,
} as const

export const customerEndpoint = {
  list: "/customers",
  options: "/customers/options",
  create: "/customers",
  detail: (customerId: string) => `/customers/${customerId}`,
  update: (customerId: string) => `/customers/${customerId}`,
  activate: (customerId: string) => `/customers/${customerId}/activate`,
  deactivate: (customerId: string) => `/customers/${customerId}/deactivate`,
  archive: (customerId: string) => `/customers/${customerId}/archive`,
  restore: (customerId: string) => `/customers/${customerId}/restore`,
  contacts: (customerId: string) => `/customers/${customerId}/contacts`,
  updateContact: (customerId: string, contactId: string) =>
    `/customers/${customerId}/contacts/${contactId}`,
  primaryContact: (customerId: string) =>
    `/customers/${customerId}/primary-contact`,
  agreementReferences: (customerId: string) =>
    `/customers/${customerId}/agreement-references`,
  licenses: (customerId: string) => `/customers/${customerId}/licenses`,
} as const

export const installationEndpoint = {
  list: "/installations",
  create: "/installations",
  detail: (installationId: string) => `/installations/${installationId}`,
  retire: (installationId: string) =>
    `/installations/${installationId}/retire`,
  allocations: (installationId: string) =>
    `/installations/${installationId}/allocations`,
  authorizations: (installationId: string) =>
    `/installations/${installationId}/authorizations`,
  downloadAuthorization: (authorizationId: string) =>
    `/deployment-authorizations/${authorizationId}/download`,
  saasTenants: "/saas-tenants",
  authorizeSaasTenant: (tenantId: string) =>
    `/saas-tenants/${tenantId}/authorize`,
  activationCredentials: "/activation-credentials",
  revokeActivationCredential: (credentialId: string) =>
    `/activation-credentials/${credentialId}/revoke`,
} as const

export const planEndpoint = {
  list: "/plans",
  create: "/plans",
  detail: (planId: string) => `/plans/${planId}`,
  retire: (planId: string) => `/plans/${planId}/retire`,
  drafts: (planId: string) => `/plans/${planId}/drafts`,
  createDraft: (planId: string) => `/plans/${planId}/drafts`,
  updateDraft: (planId: string, draftId: string) =>
    `/plans/${planId}/drafts/${draftId}`,
  validateDraft: (planId: string, draftId: string) =>
    `/plans/${planId}/drafts/${draftId}/validate`,
  publishDraft: (planId: string, draftId: string) =>
    `/plans/${planId}/drafts/${draftId}/publish`,
  versions: (planId: string) => `/plans/${planId}/versions`,
  versionDetail: (planId: string, version: number) =>
    `/plans/${planId}/versions/${version}`,
} as const

export const licenseEndpoint = {
  list: "/licenses",
  create: "/licenses",
  detail: (licenseId: string) => `/licenses/${licenseId}`,
  drafts: (licenseId: string) => `/licenses/${licenseId}/drafts`,
  createDraft: (licenseId: string) => `/licenses/${licenseId}/drafts`,
  updateDraft: (licenseId: string, draftId: string) =>
    `/licenses/${licenseId}/drafts/${draftId}`,
  issueDraft: (licenseId: string, draftId: string) =>
    `/licenses/${licenseId}/drafts/${draftId}/issue`,
  abandonDraft: (licenseId: string, draftId: string) =>
    `/licenses/${licenseId}/drafts/${draftId}/abandon`,
  revisions: (licenseId: string) => `/licenses/${licenseId}/revisions`,
  createSigningRequest: (licenseId: string, revisionNumber: number) =>
    `/licenses/${licenseId}/revisions/${revisionNumber}/signing-requests`,
  artifacts: (licenseId: string) => `/licenses/${licenseId}/artifacts`,
  downloadArtifact: (artifactId: string) =>
    `/signed-artifacts/${artifactId}/download`,
} as const

export const signingEndpoint = {
  keys: "/signing-keys",
  updateKey: (keyId: string) => `/signing-keys/${keyId}`,
} as const

export const auditEndpoint = {
  list: "/audit/events",
} as const
