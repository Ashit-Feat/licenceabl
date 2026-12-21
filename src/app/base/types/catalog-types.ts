export interface EntitlementDefinition {
  schema_version: string
  key: string
  display_name: string
  description: string
  category: string
  value_type: string
  scope: string
  unit: string
  default_enforcement_policy: string
  default_accounting_period: string
  supports_unlimited: boolean
  supports_workspace_allocation: boolean
  editable_in_plan: boolean
  fixed_structural_value: number | null
  first_release_enforced: boolean
}

export interface CountingRule {
  schema_version: string
  subject: string
  entitlement_keys: string[]
  counts_toward_quota: boolean
  rule_summary: string
  release_behavior: string
}

export interface LifecycleOperationRule {
  schema_version: string
  operation: string
  allowed_in: Record<string, boolean>
  notes: string
}

export interface EnforcementPoint {
  schema_version: string
  entitlement_key: string
  ownership_scope: string
  measurement_method: string
  enforcement_location: string
}
