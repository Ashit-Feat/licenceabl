const BASE = "/auth"

export const AUTH_ROUTE = {
  base: BASE,
  login: `${BASE}/login`,
  mfaVerify: `${BASE}/mfa-verify`,
  changePassword: `${BASE}/change-password`,
  setPassword: "/set-password",
} as const
