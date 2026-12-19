export const LICENSING_PERMISSION = {
  CATALOG_READ: "licensing.catalog.read",
  CONFIGURATION_VALIDATE: "licensing.configuration.validate",
  CONFIGURATION_PREVIEW: "licensing.configuration.preview",
  AUDIT_READ: "licensing.audit.read",

  CUSTOMERS_READ: "licensing.customers.read",
  CUSTOMERS_READ_RESTRICTED_NOTES: "licensing.customers.read_restricted_notes",
  CUSTOMERS_CREATE: "licensing.customers.create",
  CUSTOMERS_UPDATE: "licensing.customers.update",
  CUSTOMERS_MANAGE_STATUS: "licensing.customers.manage_status",
  CUSTOMERS_MANAGE_CONTACTS: "licensing.customers.manage_contacts",
  CUSTOMERS_MANAGE_COMMERCIAL_METADATA:
    "licensing.customers.manage_commercial_metadata",

  PLANS_READ: "licensing.plans.read",
  PLANS_CREATE: "licensing.plans.create",
  PLANS_EDIT_DRAFTS: "licensing.plans.edit_drafts",
  PLANS_PUBLISH: "licensing.plans.publish",
  PLANS_RETIRE: "licensing.plans.retire",
  PLANS_PREVIEW: "licensing.plans.preview",

  LICENSES_READ: "licensing.licenses.read",
  LICENSES_CREATE: "licensing.licenses.create",
  LICENSES_EDIT_DRAFTS: "licensing.licenses.edit_drafts",
  LICENSES_PREVIEW: "licensing.licenses.preview",
  LICENSES_ISSUE: "licensing.licenses.issue",
  LICENSES_ABANDON_DRAFTS: "licensing.licenses.abandon_drafts",

  STAFF_READ: "licensing.staff.read",
  STAFF_MANAGE: "licensing.staff.manage",
  SIGNING_REQUEST: "licensing.signing.request",
  SIGNING_ARTIFACTS_READ: "licensing.signing.artifacts.read",
  SIGNING_ARTIFACTS_DOWNLOAD: "licensing.signing.artifacts.download",
  SIGNING_ARTIFACTS_VERIFY: "licensing.signing.artifacts.verify",
  SIGNING_KEYS_READ: "licensing.signing_keys.read",
  SIGNING_KEYS_MANAGE: "licensing.signing_keys.manage",

  INSTALLATIONS_READ: "licensing.installations.read",
  INSTALLATIONS_MANAGE: "licensing.installations.manage",
  ALLOCATIONS_MANAGE: "licensing.allocations.manage",
  ACTIVATION_CREDENTIALS_MANAGE: "licensing.activation_credentials.manage",
  OFFLINE_ACTIVATION_APPROVE: "licensing.offline_activation.approve",
  SAAS_TENANTS_MANAGE: "licensing.saas_tenants.manage",
} as const

export type LicensingPermission =
  (typeof LICENSING_PERMISSION)[keyof typeof LICENSING_PERMISSION]

export function hasPermission(
  effectivePermissions: readonly string[] | undefined,
  required: LicensingPermission | string
): boolean {
  if (!effectivePermissions?.length) {
    return false
  }
  return effectivePermissions.includes(required)
}
