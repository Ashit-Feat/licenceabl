export type SignUpPayloadType = {
  name: string
  email: string
  password: string
}

export type LoginPayloadType = {
  email: string
  password: string
}

export type ForgotPasswordPayloadType = {
  email: string
}

export type VerifyOtpPayloadType = {
  email: string
  otp: string
}

export type UpdateUserPayloadType = {
  name?: string
  logo?: File
}
