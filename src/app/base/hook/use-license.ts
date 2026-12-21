import { apiDownload, apiRequest, type QueryParams } from "@/lib/api-client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  licenseEndpoint,
  planEndpoint,
  signingEndpoint,
} from "../const/endpoint"
import {
  licenseQueryKey,
  planQueryKey,
  signingQueryKey,
} from "../const/query-key"
import type {
  LicenseCreatePayload,
  LicenseCreateResponse,
  LicenseDraftResponse,
  LicenseListResponse,
  LicenseRevisionResponse,
  PlanListResponse,
  SignedArtifactResponse,
  SigningKeyRegisterPayload,
  SigningKeyResponse,
  SigningKeyStatusUpdatePayload,
} from "../types/license-types"

export function usePlans(params: Record<string, unknown> = { limit: 100 }) {
  return useQuery({
    queryKey: planQueryKey.list(params),
    queryFn: () =>
      apiRequest<PlanListResponse>({
        endpoint: planEndpoint.list,
        method: "GET",
        params: params as QueryParams,
      }),
  })
}

export function useCreatePlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { code: string; name: string; description?: string | null }) =>
      apiRequest({
        endpoint: planEndpoint.create,
        method: "POST",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plans"] })
    },
  })
}

export function useCreatePlanVersion(planId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: {
      change_summary?: string | null
      configuration: {
        supported_deployments: ("on_premises" | "saas" | "hybrid")[]
        permitted_connectivity_modes: ("connected" | "offline")[]
        default_validity_days: number
        default_grace_days: number
        default_max_installations: number
      }
    }) =>
      apiRequest<{ version_number: number }>({
        endpoint: planEndpoint.createVersion(planId),
        method: "POST",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plans"] })
    },
  })
}

export function usePublishPlanVersion(planId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (versionNumber: number) =>
      apiRequest({
        endpoint: planEndpoint.publishVersion(planId, versionNumber),
        method: "POST",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plans"] })
    },
  })
}

export function useLicenses(params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: licenseQueryKey.list(params),
    queryFn: () =>
      apiRequest<LicenseListResponse>({
        endpoint: licenseEndpoint.list,
        method: "GET",
        params: params as QueryParams,
      }),
  })
}

export function useCreateLicense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: LicenseCreatePayload
      idempotencyKey?: string
    }) =>
      apiRequest<LicenseCreateResponse>({
        endpoint: licenseEndpoint.create,
        method: "POST",
        body,
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.all() })
    },
  })
}

export function useLicenseDrafts(licenseId: string) {
  return useQuery({
    queryKey: licenseQueryKey.drafts(licenseId),
    queryFn: () =>
      apiRequest<LicenseDraftResponse[]>({
        endpoint: licenseEndpoint.drafts(licenseId),
        method: "GET",
      }),
    enabled: Boolean(licenseId),
  })
}

export function useIssueLicenseDraft(licenseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      draftId,
      licenseRevision,
      draftRevision,
      idempotencyKey,
    }: {
      draftId: string
      licenseRevision: number
      draftRevision: number
      idempotencyKey?: string
    }) =>
      apiRequest({
        endpoint: licenseEndpoint.issueDraft(licenseId, draftId),
        method: "POST",
        body: {
          license_revision: licenseRevision,
          draft_revision: draftRevision,
        },
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.all() })
    },
  })
}

export function useLicenseRevisions(licenseId: string) {
  return useQuery({
    queryKey: licenseQueryKey.revisions(licenseId),
    queryFn: () =>
      apiRequest<LicenseRevisionResponse[]>({
        endpoint: licenseEndpoint.revisions(licenseId),
        method: "GET",
      }),
    enabled: Boolean(licenseId),
  })
}

export function useLicenseArtifacts(licenseId: string) {
  return useQuery({
    queryKey: licenseQueryKey.artifacts(licenseId),
    queryFn: () =>
      apiRequest<SignedArtifactResponse[]>({
        endpoint: licenseEndpoint.artifacts(licenseId),
        method: "GET",
      }),
    enabled: Boolean(licenseId),
  })
}

export function useDownloadSignedArtifact() {
  return useMutation({
    mutationFn: async (artifactId: string) => {
      const { blob, filename } = await apiDownload(
        licenseEndpoint.downloadArtifact(artifactId)
      )
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = filename ?? `commercial-statement-${artifactId}.jws`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    },
  })
}

export function useSigningKeys() {
  return useQuery({
    queryKey: signingQueryKey.keys(),
    queryFn: () =>
      apiRequest<SigningKeyResponse[]>({
        endpoint: signingEndpoint.keys,
        method: "GET",
      }),
  })
}

export function useRegisterSigningKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: SigningKeyRegisterPayload) =>
      apiRequest<SigningKeyResponse>({
        endpoint: signingEndpoint.keys,
        method: "POST",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: signingQueryKey.all() })
    },
  })
}

export function useUpdateSigningKeyStatus(keyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: SigningKeyStatusUpdatePayload) =>
      apiRequest<SigningKeyResponse>({
        endpoint: signingEndpoint.updateKey(keyId),
        method: "PATCH",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: signingQueryKey.all() })
    },
  })
}
