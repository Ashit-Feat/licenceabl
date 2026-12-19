export const authEndpoint = {
  me: "/me",
  csrf: "/auth/csrf",
  login: "/auth/login",
  logout: "/auth/logout",
  logoutAll: "/auth/logout-all",
  changePassword: "/auth/change-password",
  completePasswordReset: "/auth/password-reset/complete",
  mfaEnroll: "/auth/mfa/enrollment",
  mfaConfirm: "/auth/mfa/enrollment/confirm",
  mfaVerify: "/auth/mfa/challenge/verify",
  reauthenticate: "/auth/reauthenticate",
} as const
