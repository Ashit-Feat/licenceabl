import { apiRequest } from "@/lib/api-client"
import { useMutation } from "@tanstack/react-query"
import { useContext } from "react"
import { authEndpoint } from "../const/endpoint"
import { AuthContext } from "../context/auth-context"
import type {
  CsrfResponse,
  LoginResponse,
  MfaEnrollmentResponse,
} from "../types/data"
import type {
  ChangePasswordPayloadType,
  LoginPayloadType,
  MfaChallengeVerifyPayloadType,
  MfaConfirmPayloadType,
  PasswordResetCompletePayloadType,
  ReauthenticatePayloadType,
} from "../types/payload"

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return ctx
}

export function useLogin() {
  const { applyLoginResponse } = useAuth()
  return useMutation({
    mutationFn: (body: LoginPayloadType) =>
      apiRequest<LoginResponse>({
        endpoint: authEndpoint.login,
        method: "POST",
        body,
        skipAuthInterceptor: true,
      }),
    onSuccess: (data) => {
      applyLoginResponse(data)
    },
  })
}

export function useVerifyMfaChallenge() {
  const { applyLoginResponse } = useAuth()
  return useMutation({
    mutationFn: (body: MfaChallengeVerifyPayloadType) =>
      apiRequest<LoginResponse>({
        endpoint: authEndpoint.mfaVerify,
        method: "POST",
        body,
        skipAuthInterceptor: true,
      }),
    onSuccess: (data) => {
      applyLoginResponse(data)
    },
  })
}

export function useChangePassword() {
  const { applyCsrfResponse, markPasswordChanged } = useAuth()
  return useMutation({
    mutationFn: (body: ChangePasswordPayloadType) =>
      apiRequest<CsrfResponse>({
        endpoint: authEndpoint.changePassword,
        method: "POST",
        body,
        skipAuthInterceptor: true,
      }),
    onSuccess: (data) => {
      applyCsrfResponse(data)
      markPasswordChanged()
    },
  })
}

export function useCompletePasswordReset() {
  return useMutation({
    mutationFn: (body: PasswordResetCompletePayloadType) =>
      apiRequest<void>({
        endpoint: authEndpoint.completePasswordReset,
        method: "POST",
        body,
        skipAuthInterceptor: true,
      }),
  })
}

export function useEnrollMfa() {
  return useMutation({
    mutationFn: () =>
      apiRequest<MfaEnrollmentResponse>({
        endpoint: authEndpoint.mfaEnroll,
        method: "POST",
      }),
  })
}

export function useConfirmMfa() {
  const { applyCsrfResponse, markMfaEnabled } = useAuth()
  return useMutation({
    mutationFn: (body: MfaConfirmPayloadType) =>
      apiRequest<CsrfResponse>({
        endpoint: authEndpoint.mfaConfirm,
        method: "POST",
        body,
      }),
    onSuccess: (data) => {
      applyCsrfResponse(data)
      markMfaEnabled()
    },
  })
}

export function useReauthenticate() {
  return useMutation({
    mutationFn: (body: ReauthenticatePayloadType) =>
      apiRequest<void>({
        endpoint: authEndpoint.reauthenticate,
        method: "POST",
        body,
        skipAuthInterceptor: true,
      }),
  })
}

export function useLogout() {
  const { clearAuthState } = useAuth()
  return useMutation({
    mutationFn: () =>
      apiRequest<void>({
        endpoint: authEndpoint.logout,
        method: "POST",
        skipAuthInterceptor: true,
      }),
    onSettled: () => {
      clearAuthState()
    },
  })
}

export function useLogoutAll() {
  const { clearAuthState } = useAuth()
  return useMutation({
    mutationFn: () =>
      apiRequest<void>({
        endpoint: authEndpoint.logoutAll,
        method: "POST",
        skipAuthInterceptor: true,
      }),
    onSettled: () => {
      clearAuthState()
    },
  })
}
