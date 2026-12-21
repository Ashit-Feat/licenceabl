import type { StaffUserResponse } from "@/app/auth/types/data"
import { apiRequest } from "@/lib/api-client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { staffEndpoint } from "../const/endpoint"
import { staffQueryKey } from "../const/query-key"
import type {
  PasswordResetIssueResponse,
  StaffRolesUpdatePayload,
  StaffUserCreatePayload,
  StaffUserCreateResponse,
  StaffUserUpdatePayload,
} from "../types/staff-types"

export function useStaffUsers(enabled = true) {
  return useQuery({
    queryKey: staffQueryKey.list(),
    queryFn: () =>
      apiRequest<StaffUserResponse[]>({
        endpoint: staffEndpoint.list,
        method: "GET",
      }),
    enabled,
  })
}

export function useCreateStaffUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: StaffUserCreatePayload) =>
      apiRequest<StaffUserCreateResponse>({
        endpoint: staffEndpoint.create,
        method: "POST",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: staffQueryKey.list() })
    },
  })
}

export function useUpdateStaffUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      userId,
      body,
    }: {
      userId: string
      body: StaffUserUpdatePayload
    }) =>
      apiRequest<StaffUserResponse>({
        endpoint: staffEndpoint.update(userId),
        method: "PATCH",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: staffQueryKey.list() })
    },
  })
}

export function useUpdateStaffRoles() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      userId,
      body,
    }: {
      userId: string
      body: StaffRolesUpdatePayload
    }) =>
      apiRequest<StaffUserResponse>({
        endpoint: staffEndpoint.updateRoles(userId),
        method: "PUT",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: staffQueryKey.list() })
    },
  })
}

export function useIssueStaffPasswordReset() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) =>
      apiRequest<PasswordResetIssueResponse>({
        endpoint: staffEndpoint.issuePasswordReset(userId),
        method: "POST",
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: staffQueryKey.list() })
    },
  })
}

export function useResendStaffInvite() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) =>
      apiRequest<PasswordResetIssueResponse>({
        endpoint: staffEndpoint.resendInvite(userId),
        method: "POST",
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: staffQueryKey.list() })
    },
  })
}
