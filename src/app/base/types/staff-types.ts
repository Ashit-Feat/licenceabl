import type { StaffUserResponse } from "@/app/auth/types/data"

export const STAFF_ROLES = [
  "licensing-admins",
  "licensing-auditors",
  "licensing-configurators",
  "licensing-plan-publishers",
  "licensing-license-issuers",
  "licensing-signing-admins",
  "licensing-staff-admins",
  "licensing-customer-ops",
] as const

export type StaffRole = (typeof STAFF_ROLES)[number]

export interface StaffUserCreatePayload {
  email: string
  display_name: string
  roles: string[]
  initial_password?: string | null
}

export interface StaffUserCreateResponse {
  user: StaffUserResponse
  email_sent: boolean
  setup_token: string | null
}

export interface StaffUserUpdatePayload {
  display_name?: string | null
  is_active?: boolean | null
  password_change_required?: boolean | null
}

export interface StaffRolesUpdatePayload {
  roles: string[]
}

export interface PasswordResetIssueResponse {
  user_id: string
  token_purpose: "password_reset" | "invite"
  expires_at: string
  email_sent: boolean
  reset_token: string | null
}
