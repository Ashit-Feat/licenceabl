import { apiDownload, apiRequest, type QueryParams } from "@/lib/api-client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { installationEndpoint } from "../const/endpoint"
import { installationQueryKey, licenseQueryKey } from "../const/query-key"
import type {
  ActivationCredentialCreatePayload,
  ActivationCredentialCreateResponse,
  ActivationCredentialResponse,
  DeploymentAuthorizationResponse,
  InstallationCreatePayload,
  InstallationListParams,
  InstallationResponse,
  InstallationRetirePayload,
  SaasTenantAuthorizePayload,
  SaasTenantBindPayload,
  SaasTenantBindingResponse,
} from "../types/installation-types"

export function useInstallations(params: InstallationListParams = {}) {
  return useQuery({
    queryKey: installationQueryKey.list(params as Record<string, unknown>),
    queryFn: () =>
      apiRequest<InstallationResponse[]>({
        endpoint: installationEndpoint.list,
        method: "GET",
        params: params as QueryParams,
      }),
  })
}

export function useInstallation(installationId: string) {
  return useQuery({
    queryKey: installationQueryKey.detail(installationId),
    queryFn: () =>
      apiRequest<InstallationResponse>({
        endpoint: installationEndpoint.detail(installationId),
        method: "GET",
      }),
    enabled: Boolean(installationId),
  })
}

export function useRegisterInstallation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: InstallationCreatePayload
      idempotencyKey?: string
    }) =>
      apiRequest<InstallationResponse>({
        endpoint: installationEndpoint.create,
        method: "POST",
        body,
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: installationQueryKey.all() })
    },
  })
}

export function useRetireInstallation(installationId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: InstallationRetirePayload) =>
      apiRequest<InstallationResponse>({
        endpoint: installationEndpoint.retire(installationId),
        method: "POST",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: installationQueryKey.all() })
    },
  })
}

export function useInstallationAuthorizations(installationId: string) {
  return useQuery({
    queryKey: installationQueryKey.authorizations(installationId),
    queryFn: () =>
      apiRequest<DeploymentAuthorizationResponse[]>({
        endpoint: installationEndpoint.authorizations(installationId),
        method: "GET",
      }),
    enabled: Boolean(installationId),
  })
}

export function useCreateActivationCredential() {
  return useMutation({
    mutationFn: (body: ActivationCredentialCreatePayload) =>
      apiRequest<ActivationCredentialCreateResponse>({
        endpoint: installationEndpoint.activationCredentials,
        method: "POST",
        body,
      }),
  })
}

export function useRevokeActivationCredential() {
  return useMutation({
    mutationFn: (credentialId: string) =>
      apiRequest<ActivationCredentialResponse>({
        endpoint: installationEndpoint.revokeActivationCredential(credentialId),
        method: "POST",
      }),
  })
}

export function useDownloadDeploymentAuthorization() {
  return useMutation({
    mutationFn: async (authorizationId: string) => {
      const { blob, filename } = await apiDownload(
        installationEndpoint.downloadAuthorization(authorizationId)
      )
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download =
        filename ?? `deployment-authorization-${authorizationId}.jws`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    },
  })
}

export function useBindSaasTenant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: SaasTenantBindPayload
      idempotencyKey?: string
    }) =>
      apiRequest<SaasTenantBindingResponse>({
        endpoint: installationEndpoint.saasTenants,
        method: "POST",
        body,
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.all() })
      qc.invalidateQueries({ queryKey: installationQueryKey.all() })
    },
  })
}

export function useAuthorizeSaasTenant(tenantId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      body = {},
      idempotencyKey,
    }: {
      body?: SaasTenantAuthorizePayload
      idempotencyKey?: string
    }) =>
      apiRequest<DeploymentAuthorizationResponse>({
        endpoint: installationEndpoint.authorizeSaasTenant(tenantId),
        method: "POST",
        body,
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.all() })
      qc.invalidateQueries({ queryKey: installationQueryKey.all() })
    },
  })
}
