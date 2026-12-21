export type DeploymentType = "on_premises" | "saas" | "hybrid"
export type LicenseCategory = "subscription" | "perpetual" | "evaluation"

export interface PlanSummary {
  id: string
  name: string
  code: string
  status: string
  latest_published_version: number | null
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
  status: string
  current_revision_number: number | null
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
    permitted_connectivity_modes: ("connected" | "offline")[]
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
  effective_from: string
  expires_at: string
  status: string
  issued_at: string
  issued_by: string
}

export interface SignedArtifactResponse {
  id: string
  license_id: string
  license_revision_number: number
  key_id: string
  compact_jws: string
  created_at: string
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
