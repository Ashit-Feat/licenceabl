import { useFetch } from "@/hooks/use-fetch"
import { useMutation } from "@tanstack/react-query"
import { authEndpoint } from "../const/endpoint"
import type {
  ForgotPasswordPayloadType,
  LoginPayloadType,
  SignUpPayloadType,
  UpdateUserPayloadType,
  VerifyOtpPayloadType,
} from "../types/payload"

export function useSignUp() {
  const f = useFetch()
  return useMutation({
    mutationFn: (body: SignUpPayloadType) =>
      f({
        endpoint: authEndpoint.signUp,
        method: "POST",
        body,
      }),
  })
}

export function useLogin() {
  const f = useFetch()
  return useMutation({
    mutationFn: (body: LoginPayloadType) =>
      f({
        endpoint: authEndpoint.login,
        method: "POST",
        body,
      }),
  })
}

export function useForgotPassword() {
  const f = useFetch()
  return useMutation({
    mutationFn: (body: ForgotPasswordPayloadType) =>
      f({
        endpoint: authEndpoint.forgotPassword,
        method: "PATCH",
        body,
      }),
  })
}

export function useVerifyOtp() {
  const f = useFetch()
  return useMutation({
    mutationFn: (body: VerifyOtpPayloadType) =>
      f({
        endpoint: authEndpoint.verifyOtp,
        method: "POST",
        body,
      }),
  })
}

export function useRefreshToken() {
  const f = useFetch()
  return useMutation({
    mutationFn: () =>
      f({
        endpoint: authEndpoint.refresh,
        method: "PATCH",
      }),
  })
}

export function useUpdateUser() {
  const f = useFetch()
  return useMutation({
    mutationFn: (body: UpdateUserPayloadType) => {
      const formData = new FormData()
      if (body.name !== undefined) {
        formData.append("name", body.name)
      }
      if (body.logo) {
        formData.append("logo", body.logo)
      }
      return f({
        endpoint: authEndpoint.update,
        method: "PATCH",
        body: formData,
      })
    },
  })
}
