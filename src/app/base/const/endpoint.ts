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
  activationCredentials: "/activation-credentials",
  revokeActivationCredential: (credentialId: string) =>
    `/activation-credentials/${credentialId}/revoke`,
} as const

export const planEndpoint = {
  list: "/plans",
  create: "/plans",
  createVersion: (planId: string) => `/plans/${planId}/versions`,
  publishVersion: (planId: string, versionNumber: number) =>
    `/plans/${planId}/versions/${versionNumber}/publish`,
} as const

export const licenseEndpoint = {
  list: "/licenses",
  create: "/licenses",
  detail: (licenseId: string) => `/licenses/${licenseId}`,
  drafts: (licenseId: string) => `/licenses/${licenseId}/drafts`,
  issueDraft: (licenseId: string, draftId: string) =>
    `/licenses/${licenseId}/drafts/${draftId}/issue`,
  revisions: (licenseId: string) => `/licenses/${licenseId}/revisions`,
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
