import { apiRequest, registerApiAuthHandlers } from "@/lib/api-client"
import { isApiError, LICENSING_ERROR_CODES } from "@/lib/api-error"
import { clearCsrfToken, setCsrfToken } from "@/lib/csrf"
import {
  hasPermission as checkPermission,
  type LicensingPermission,
} from "@/lib/permissions"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { MfaEnrollmentDialog } from "../components/form/mfa-enrollment-dialog"
import { ReauthenticateDialog } from "../components/form/reauthenticate-dialog"
import { authEndpoint } from "../const/endpoint"
import { authQueryKey } from "../const/query-key"
import { AuthContext, type AuthContextValue } from "../context/auth-context"
import type {
  AuthPhase,
  CsrfResponse,
  LoginResponse,
  StaffIdentityResponse,
  StaffUserResponse,
} from "../types/data"

const USER_PROFILE_STORAGE_KEY = "agentabl_licensing_staff_user"

function readStoredUser(): StaffUserResponse | null {
  try {
    const raw = sessionStorage.getItem(USER_PROFILE_STORAGE_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as StaffUserResponse
  } catch {
    return null
  }
}

function writeStoredUser(user: StaffUserResponse | null): void {
  try {
    if (user) {
      sessionStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(user))
    } else {
      sessionStorage.removeItem(USER_PROFILE_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<StaffUserResponse | null>(() =>
    readStoredUser()
  )
  const [pendingMfaChallenge, setPendingMfaChallenge] = useState(false)
  const [forcedPasswordChange, setForcedPasswordChange] = useState(false)

  const [reauthOpen, setReauthOpen] = useState(false)
  const reauthResolverRef = useRef<((ok: boolean) => void) | null>(null)
  const [mfaEnrollOpen, setMfaEnrollOpen] = useState(false)

  const meQuery = useQuery<StaffIdentityResponse>({
    queryKey: authQueryKey.me(),
    queryFn: () =>
      apiRequest<StaffIdentityResponse>({
        endpoint: authEndpoint.me,
        method: "GET",
        skipAuthInterceptor: true,
      }),
    retry: false,
    staleTime: 60_000,
  })

  const clearAuthState = useCallback(() => {
    clearCsrfToken()
    writeStoredUser(null)
    setUser(null)
    setPendingMfaChallenge(false)
    setForcedPasswordChange(false)
    queryClient.removeQueries({ queryKey: authQueryKey.me() })
    queryClient.clear()
  }, [queryClient])

  const applyCsrfResponse = useCallback((res: CsrfResponse) => {
    setCsrfToken(res.csrf_token)
  }, [])

  const applyLoginResponse = useCallback(
    (res: LoginResponse) => {
      setCsrfToken(res.csrf_token)
      setUser(res.user)
      writeStoredUser(res.user)
      setPendingMfaChallenge(res.mfa_required)
      setForcedPasswordChange(res.password_change_required)

      if (!res.mfa_required) {
        void queryClient.invalidateQueries({ queryKey: authQueryKey.me() })
      } else {
        queryClient.removeQueries({ queryKey: authQueryKey.me() })
      }
    },
    [queryClient]
  )

  const markPasswordChanged = useCallback(() => {
    setForcedPasswordChange(false)
    setUser((prev) => {
      if (!prev) {
        return prev
      }
      const next = { ...prev, password_change_required: false }
      writeStoredUser(next)
      return next
    })
    void queryClient.invalidateQueries({ queryKey: authQueryKey.me() })
  }, [queryClient])

  const markMfaEnabled = useCallback(() => {
    setUser((prev) => {
      if (!prev) {
        return prev
      }
      const next = { ...prev, mfa_enabled: true }
      writeStoredUser(next)
      return next
    })
    void queryClient.invalidateQueries({ queryKey: authQueryKey.me() })
  }, [queryClient])

  const requestReauth = useCallback((): Promise<boolean> => {
    if (reauthResolverRef.current) {
      return Promise.resolve(false)
    }
    return new Promise<boolean>((resolve) => {
      reauthResolverRef.current = resolve
      setReauthOpen(true)
    })
  }, [])

  const handleReauthResult = useCallback((success: boolean) => {
    setReauthOpen(false)
    const resolve = reauthResolverRef.current
    reauthResolverRef.current = null
    resolve?.(success)
  }, [])

  const openMfaEnrollment = useCallback(() => {
    setMfaEnrollOpen(true)
  }, [])

  useEffect(() => {
    registerApiAuthHandlers({
      onUnauthenticated: () => {
        clearAuthState()
      },
      onReauthRequired: requestReauth,
      onPasswordChangeRequired: () => {
        setForcedPasswordChange(true)
      },
      onMfaRequired: () => {
        setMfaEnrollOpen(true)
      },
    })
    return () => {
      registerApiAuthHandlers({})
    }
  }, [clearAuthState, requestReauth])

  // Clear persisted stale user profile if /me resolves to a different subject
  useEffect(() => {
    if (meQuery.data && user && meQuery.data.subject !== user.id) {
      writeStoredUser(null)
    }
  }, [meQuery.data, user])

  const authPhase: AuthPhase = useMemo(() => {
    if (pendingMfaChallenge) {
      return "mfa_pending"
    }
    if (meQuery.isLoading && !meQuery.data) {
      return "loading"
    }
    if (meQuery.isError) {
      if (isApiError(meQuery.error)) {
        if (meQuery.error.code === LICENSING_ERROR_CODES.MFA_REQUIRED) {
          return "mfa_pending"
        }
        if (
          meQuery.error.code === LICENSING_ERROR_CODES.PASSWORD_CHANGE_REQUIRED
        ) {
          return "password_change_required"
        }
      }
      return "unauthenticated"
    }
    if (meQuery.data) {
      if (forcedPasswordChange || user?.password_change_required) {
        return "password_change_required"
      }
      return "authenticated"
    }
    return "unauthenticated"
  }, [
    pendingMfaChallenge,
    meQuery.isLoading,
    meQuery.data,
    meQuery.isError,
    meQuery.error,
    forcedPasswordChange,
    user?.password_change_required,
  ])

  const identity = meQuery.data ?? null
  const activeUser =
    identity && user && user.id !== identity.subject ? null : user

  const hasPermission = useCallback(
    (permission: LicensingPermission | string) =>
      checkPermission(identity?.effective_permissions, permission),
    [identity?.effective_permissions]
  )

  const value: AuthContextValue = useMemo(
    () => ({
      authPhase,
      isLoading: authPhase === "loading",
      isAuthenticated: authPhase === "authenticated",
      identity,
      user: activeUser,
      hasPermission,
      applyLoginResponse,
      applyCsrfResponse,
      markPasswordChanged,
      markMfaEnabled,
      clearAuthState,
      requestReauth,
      openMfaEnrollment,
    }),
    [
      authPhase,
      identity,
      activeUser,
      hasPermission,
      applyLoginResponse,
      applyCsrfResponse,
      markPasswordChanged,
      markMfaEnabled,
      clearAuthState,
      requestReauth,
      openMfaEnrollment,
    ]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      {reauthOpen && (
        <ReauthenticateDialog open={reauthOpen} onResult={handleReauthResult} />
      )}
      {mfaEnrollOpen && (
        <MfaEnrollmentDialog
          open={mfaEnrollOpen}
          onOpenChange={setMfaEnrollOpen}
        />
      )}
    </AuthContext.Provider>
  )
}
