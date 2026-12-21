export type DeploymentType = "on_premises" | "saas"
export type LicenseCategory = "subscription" | "perpetual" | "evaluation"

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
  entitlement_key?: string | null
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
  created_at: string
  updated_at: string
}

export interface LicenseListResponse {
  items: LicenseResponse[]
  total: number
  limit: number
  offset: number
}

export interface LicenseCreatePayload {
  customer_id: string
  agreement_reference_id?: string | null
  name: string
  deployment_type: DeploymentType
  plan_id: string
  plan_version_number: number
  change_summary?: string | null
  configuration: {
    license_category: LicenseCategory
    effective_from: string
    expires_at: string
    grace_days: number
    connected_lease_ttl_days: number
    max_installations: number
    permitted_connectivity_modes: ("connected" | "restricted" | "air_gapped")[]
  }
}

export interface LicenseDraftResponse {
  id: string
  license_id: string
  status: string
  revision: number
  plan_id: string
  plan_version_number: number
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
