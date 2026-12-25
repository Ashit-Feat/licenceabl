export type DeploymentType = "on_premises" | "saas"
export type LicenseCategory = "subscription" | "trial"
export type ConnectivityModeValue = "connected" | "restricted" | "air_gapped"

export const CONNECTIVITY_MODE_OPTIONS: {
  value: ConnectivityModeValue
  label: string
  description: string
}[] = [
  {
    value: "connected",
    label: "Connected",
    description:
      "Server has internet access; activates online with an act_... key and auto-renews leases.",
  },
  {
    value: "restricted",
    label: "Restricted",
    description:
      "Limited/proxied internet; activates online with longer offline lease tolerance.",
  },
  {
    value: "air_gapped",
    label: "Air-Gapped",
    description:
      "No internet access; activates manually using signed .jws files.",
  },
]

export interface PlanSummary {
  id: string
  name: string
  code: string
  description: string | null
  status: string
  revision: number
  next_version_number: number
  created_at: string
  updated_at: string
}

export type EntitlementState = "disabled" | "limited" | "unlimited"

export interface PlanEntitlementValue {
  schema_version?: string
  key: string
  value_type: string
  scope: string
  unit: string
  state: EntitlementState
  limit: number | null
  enabled: boolean | null
  allowed_values: string[] | null
  enforcement_policy: string
  accounting_period: string
}

export interface PlanConfigurationPayload {
  schema_version?: string
  supported_deployments: DeploymentType[]
  permitted_connectivity_modes: ("connected" | "restricted" | "air_gapped")[]
  default_validity_days: number
  default_grace_days: number
  default_max_installations: number
  descriptive_pricing_ref?: string | null
  external_product_ref?: string | null
  entitlements: Record<string, PlanEntitlementValue>
}

export interface PlanDraftDetail {
  id: string
  plan_id: string
  status: string
  revision: number
  configuration: PlanConfigurationPayload
  change_summary: string | null
  created_at: string
  updated_at: string
}

export interface PlanValidationIssue {
  code: string
  severity: "error" | "warning"
  message: string
  key?: string | null
}

export interface PlanDraftValidationResponse {
  draft_id: string
  valid: boolean
  configuration_digest: string | null
  issues: PlanValidationIssue[]
}

export interface PlanVersionResponse {
  id: string
  plan_id: string
  plan_code: string
  version_number: number
  snapshot?: PlanConfigurationPayload
  change_summary: string | null
  published_at: string
  published_by: string
}

export interface PlanListResponse {
  items: PlanSummary[]
  total: number
  limit: number
  offset: number
}

export interface LicenseDeploymentSummary {
  deployment_binding_type:
    | "unprovisioned"
    | "on_premises_installation"
    | "saas_tenant"
  installation_id: string | null
  installation_uid: string | null
  installation_name: string | null
  saas_tenant_binding_id: string | null
  tenant_key: string | null
  workspace_id: string | null
  provisioning_status: string
}

export interface LicenseResponse {
  id: string
  license_number: string
  customer_id: string
  agreement_reference_id: string | null
  name: string
  deployment_type: DeploymentType
  administrative_status: string
  next_revision_number: number
  revision: number
  deployment?: LicenseDeploymentSummary | null
  created_at: string
  updated_at: string
}

export interface LicenseListResponse {
  items: LicenseResponse[]
  total: number
  limit: number
  offset: number
}

export type LicenseChangePurpose =
  | "initial_issuance"
  | "amendment"
  | "renewal"
  | "plan_change"

export interface LicenseDraftConfigurationPayload {
  license_category: LicenseCategory
  effective_from: string
  expires_at: string
  grace_days: number
  connected_lease_ttl_days: number
  max_installations: number
  permitted_connectivity_modes: ("connected" | "restricted" | "air_gapped")[]
}

export interface LicenseCreatePayload {
  customer_id: string
  agreement_reference_id?: string | null
  name: string
  deployment_type: DeploymentType
  plan_id: string
  plan_version_number: number
  change_summary?: string | null
  configuration: LicenseDraftConfigurationPayload
}

export interface LicenseDraftCreatePayload {
  source_revision_number?: number | null
  plan_id?: string | null
  plan_version_number?: number | null
  change_purpose: LicenseChangePurpose
  change_summary?: string | null
  configuration?: LicenseDraftConfigurationPayload | null
}

export interface LicenseDraftUpdatePayload {
  revision: number
  plan_id?: string | null
  plan_version_number?: number | null
  change_purpose?: LicenseChangePurpose | null
  change_summary?: string | null
  configuration?: LicenseDraftConfigurationPayload | null
}

export interface LicenseDraftResponse {
  id: string
  license_id: string
  status: string
  revision: number
  plan_id?: string
  plan_version_id?: string
  plan_version_number?: number
  change_purpose?: LicenseChangePurpose
  change_summary?: string | null
  configuration?: LicenseDraftConfigurationPayload
  created_at: string
}

export interface LicenseCreateResponse {
  license: LicenseResponse
  draft: LicenseDraftResponse
}

export interface LicenseRevisionResponse {
  id: string
  license_id: string
  revision_number: number
  license_category: string
  change_purpose?: LicenseChangePurpose
  change_summary?: string | null
  permitted_connectivity_modes?: ConnectivityModeValue[]
  resolved_snapshot?: {
    plan_code?: string
    plan_version_number?: number
    [key: string]: unknown
  }
  effective_from: string
  expires_at: string
  issued_at: string
  issued_by: string
}

export interface SignedArtifactResponse {
  id: string
  license_id: string
  license_revision_number: number
  signing_key_id: string
  issued_at: string
  compact_jws: string
}

export interface SigningKeyResponse {
  key_id: string
  algorithm: string
  public_key_pem: string
  status: string
  created_at: string
  rotated_at: string | null
  revoked_at: string | null
}

export interface SigningKeyRegisterPayload {
  key_id: string
  public_key_pem: string
  algorithm?: string
}

export interface SigningKeyStatusUpdatePayload {
  status: "active" | "retired" | "revoked"
  reason?: string
}
