export interface StaffUserResponse {
  id: string
  email: string
  display_name: string
  is_active: boolean
  password_change_required: boolean
  mfa_enabled: boolean
  roles: string[]
  created_at: string
  updated_at: string
  last_login_at: string | null
}

export interface LoginResponse {
  authenticated: boolean
  mfa_required: boolean
  password_change_required: boolean
  csrf_token: string
  user: StaffUserResponse
}

export interface StaffIdentityResponse {
  issuer: string
  subject: string
  groups: string[]
  effective_permissions: string[]
}

export interface CsrfResponse {
  csrf_token: string
}

export interface MfaEnrollmentResponse {
  secret: string
  provisioning_uri: string
  recovery_codes: string[]
}

export type AuthPhase =
  | "loading"
  | "unauthenticated"
  | "mfa_pending"
  | "password_change_required"
  | "authenticated"
