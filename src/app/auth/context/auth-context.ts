import { createContext } from "react"
import type { LicensingPermission } from "@/lib/permissions"
import type {
  AuthPhase,
  CsrfResponse,
  LoginResponse,
  StaffIdentityResponse,
  StaffUserResponse,
} from "../types/data"

export interface AuthContextValue {
  authPhase: AuthPhase
  isLoading: boolean
  isAuthenticated: boolean
  identity: StaffIdentityResponse | null
  user: StaffUserResponse | null
  hasPermission: (permission: LicensingPermission | string) => boolean
  applyLoginResponse: (response: LoginResponse) => void
  applyCsrfResponse: (response: CsrfResponse) => void
  markPasswordChanged: () => void
  markMfaEnabled: () => void
  clearAuthState: () => void
  requestReauth: () => Promise<boolean>
  openMfaEnrollment: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
