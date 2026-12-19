export interface LoginPayloadType {
  email: string
  password: string
}

export interface MfaChallengeVerifyPayloadType {
  code?: string | null
  recovery_code?: string | null
}

export interface ChangePasswordPayloadType {
  current_password: string
  new_password: string
}

export interface PasswordResetCompletePayloadType {
  token: string
  new_password: string
}

export interface MfaConfirmPayloadType {
  code: string
}

export interface ReauthenticatePayloadType {
  password: string
  mfa_code?: string | null
}
