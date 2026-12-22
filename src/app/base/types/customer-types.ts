export const CUSTOMER_STATUSES = [
  "draft",
  "active",
  "inactive",
  "archived",
] as const

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number]

export const CUSTOMER_TYPES = [
  "enterprise",
  "mid_market",
  "startup",
  "government",
  "partner",
  "internal",
] as const

export type CustomerType = (typeof CUSTOMER_TYPES)[number]

export const CONTACT_ROLES = [
  "primary",
  "technical",
  "billing",
  "support",
  "executive",
  "security",
] as const

export type ContactRole = (typeof CONTACT_ROLES)[number]

export const DESCRIPTIVE_RENEWAL_TYPES = ["manual", "auto", "none"] as const

export type DescriptiveRenewalType =
  (typeof DESCRIPTIVE_RENEWAL_TYPES)[number]

export interface BusinessAddress {
  line1: string
  line2?: string | null
  city: string
  state_or_region?: string | null
  postal_code?: string | null
  country_code: string
}

export interface AccountOwnerRef {
  issuer: string
  subject: string
  verified: boolean
}

export interface CustomerContactResponse {
  id: string
  customer_id: string
  full_name: string
  email: string
  phone: string | null
  job_title: string | null
  department: string | null
  roles: string[]
  is_primary: boolean
  is_active: boolean
  revision: number
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
}

export interface CustomerResponse {
  id: string
  customer_number: string
  display_name: string
  legal_name: string | null
  customer_type: string
  industry: string | null
  organization_domain: string | null
  country_code: string | null
  business_address: Record<string, unknown> | null
  status: CustomerStatus
  account_owner: AccountOwnerRef | null
  external_crm_ref: string | null
  support_tier_ref: string | null
  notes: string | null
  authorizes_platform_usage: false
  revision: number
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
  archived_at: string | null
  primary_contact: CustomerContactResponse | null
}

export interface CustomerOptionItem {
  value: string
  label: string
}

export interface CustomerOptionsResponse {
  customer_types: CustomerOptionItem[]
  industries: string[]
}

export interface CustomerListResponse {
  items: CustomerResponse[]
  total: number
  limit: number
  offset: number
}

export interface CustomerListParams {
  status?: CustomerStatus
  include_archived?: boolean
  customer_type?: string
  account_owner_subject?: string
  search?: string
  sort_by?: "created_at" | "updated_at" | "display_name" | "customer_number"
  sort_order?: "asc" | "desc"
  limit?: number
  offset?: number
}

export interface CustomerContactCreatePayload {
  full_name: string
  email: string
  phone?: string | null
  job_title?: string | null
  department?: string | null
  roles?: ContactRole[]
  is_primary?: boolean
}

export interface CustomerContactUpdatePayload {
  revision: number
  full_name?: string
  email?: string
  phone?: string | null
  job_title?: string | null
  department?: string | null
  roles?: ContactRole[]
  is_active?: boolean
}

export interface PrimaryContactSelectPayload {
  contact_id: string
  customer_revision: number
}

export interface CustomerCreatePayload {
  display_name: string
  legal_name?: string | null
  customer_type?: CustomerType
  industry?: string | null
  organization_domain?: string | null
  country_code?: string | null
  business_address?: BusinessAddress | null
  external_crm_ref?: string | null
  support_tier_ref?: string | null
  notes?: string | null
  primary_contact?: CustomerContactCreatePayload | null
}

export interface CustomerUpdatePayload {
  revision: number
  display_name?: string
  legal_name?: string | null
  customer_type?: CustomerType
  industry?: string | null
  organization_domain?: string | null
  country_code?: string | null
  business_address?: BusinessAddress | null
  external_crm_ref?: string | null
  support_tier_ref?: string | null
  notes?: string | null
}

export interface CustomerActivatePayload {
  revision: number
  reason?: string | null
}

export interface CustomerStatusReasonPayload {
  revision: number
  reason: string
}

export interface AgreementReferenceCreatePayload {
  external_reference: string
  agreement_category: string
  descriptive_start_date?: string | null
  descriptive_end_date?: string | null
  renewal_type?: DescriptiveRenewalType | null
  support_agreement_ref?: string | null
  document_reference?: string | null
  notes?: string | null
}

export interface AgreementReferenceResponse {
  id: string
  customer_id: string
  external_reference: string
  agreement_category: string
  descriptive_start_date: string | null
  descriptive_end_date: string | null
  renewal_type: DescriptiveRenewalType | null
  support_agreement_ref: string | null
  document_reference: string | null
  notes: string | null
  authorizes_usage: false
  created_at: string
  created_by: string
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

export interface CustomerLicenseItem {
  id: string
  license_number: string
  customer_id: string
  agreement_reference_id: string | null
  name: string
  deployment_type: "saas" | "on_premises"
  administrative_status: "active" | "suspended"
  next_revision_number: number
  revision: number
  deployment: LicenseDeploymentSummary | null
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
}

export interface CustomerLicenseListResponse {
  items: CustomerLicenseItem[]
  total: number
  limit: number
  offset: number
}
