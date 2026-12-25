export type ConnectivityMode = "connected" | "restricted" | "air_gapped"

export interface InstallationListParams {
  customer_id?: string
  license_id?: string
}

export interface InstallationCreatePayload {
  installation_uid: string
  customer_id: string
  license_id: string
  installation_name: string
  environment: string
  connectivity_mode: ConnectivityMode
  public_key_pem: string
  product_version?: string | null
  platform_metadata?: Record<string, unknown>
}

export interface InstallationRetirePayload {
  reason: string
}

export interface SaasTenantBindPayload {
  tenant_key: string
  customer_id: string
  license_id: string
  workspace_id?: string | null
  environment?: string
}

export interface SaasTenantBindingResponse {
  id: string
  tenant_key: string
  customer_id: string
  license_id: string
  workspace_id: string | null
  environment: string
  status: string
  next_allocation_revision: number
  next_lease_sequence: number
  created_at: string
  updated_at: string
}

export interface SaasTenantAuthorizePayload {
  notes?: string | null
}

export interface InstallationResponse {
  id: string
  installation_uid: string
  customer_id: string
  license_id: string | null
  workspace_id: string | null
  installation_name: string
  environment: string
  connectivity_mode: string
  product_version: string | null
  platform_metadata: Record<string, unknown>
  registration_status: string
  next_allocation_revision: number
  next_lease_sequence: number
  retired_at: string | null
  retirement_reason: string | null
  revision: number
  created_at: string
  updated_at: string
}

export interface DeploymentAuthorizationResponse {
  id: string
  license_id: string
  license_revision_id: string
  subject_type: string
  installation_id: string | null
  saas_tenant_binding_id: string | null
  allocation_id: string | null
  lease_sequence: number
  issued_at: string
  effective_from?: string
  expires_at?: string
  valid_from: string
  valid_until: string
  grace_until: string | null
  key_id: string
  compact_jws: string
  status: string
  superseded_at: string | null
  revoked_at: string | null
  revocation_reason: string | null
}

export interface ActivationCredentialCreatePayload {
  customer_id: string
  license_id: string
  installation_id?: string | null
  max_uses?: number
  expires_at: string
}

export interface ActivationCredentialResponse {
  id: string
  customer_id: string
  license_id: string
  installation_id: string | null
  max_uses: number
  used_count: number
  expires_at: string
  revoked_at: string | null
  created_at: string
}

export interface ActivationCredentialCreateResponse {
  id: string
  customer_id: string
  license_id: string
  installation_id: string | null
  max_uses: number
  used_count: number
  expires_at: string
  raw_credential: string
}
