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
  LicenseDraftCreatePayload,
  LicenseDraftResponse,
  LicenseDraftUpdatePayload,
  LicenseListResponse,
  LicenseRevisionResponse,
  PlanConfigurationPayload,
  PlanDraftDetail,
  PlanDraftValidationResponse,
  PlanListResponse,
  PlanSummary,
  PlanVersionResponse,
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

export function useRetirePlan(planId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { revision: number; reason: string }) =>
      apiRequest({
        endpoint: planEndpoint.retire(planId),
        method: "POST",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planQueryKey.all() })
    },
  })
}

export function usePlan(planId: string) {
  return useQuery({
    queryKey: planQueryKey.detail(planId),
    queryFn: () =>
      apiRequest<PlanSummary>({
        endpoint: planEndpoint.detail(planId),
        method: "GET",
      }),
    enabled: Boolean(planId),
  })
}

export function usePlanDrafts(planId: string) {
  return useQuery({
    queryKey: planQueryKey.drafts(planId),
    queryFn: () =>
      apiRequest<PlanDraftDetail[]>({
        endpoint: planEndpoint.drafts(planId),
        method: "GET",
      }),
    enabled: Boolean(planId),
  })
}

export function usePlanVersions(planId: string) {
  return useQuery({
    queryKey: planQueryKey.versions(planId),
    queryFn: () =>
      apiRequest<PlanVersionResponse[]>({
        endpoint: planEndpoint.versions(planId),
        method: "GET",
      }),
    enabled: Boolean(planId),
  })
}

export function usePlanVersion(planId: string, version: number | null) {
  return useQuery({
    queryKey: planQueryKey.versionDetail(planId, version ?? 0),
    queryFn: () =>
      apiRequest<PlanVersionResponse>({
        endpoint: planEndpoint.versionDetail(planId, version ?? 0),
        method: "GET",
      }),
    enabled: Boolean(planId && version && version > 0),
  })
}

export function useCreatePlanDraft(planId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: {
      source_version_number?: number | null
      change_summary?: string | null
      configuration?: PlanConfigurationPayload
    }) =>
      apiRequest<PlanDraftDetail>({
        endpoint: planEndpoint.createDraft(planId),
        method: "POST",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planQueryKey.all() })
    },
  })
}

export function useUpdatePlanDraft(planId: string, draftId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: {
      revision: number
      change_summary?: string | null
      configuration?: PlanConfigurationPayload
    }) =>
      apiRequest<PlanDraftDetail>({
        endpoint: planEndpoint.updateDraft(planId, draftId),
        method: "PATCH",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planQueryKey.all() })
    },
  })
}

export function useValidatePlanDraft(planId: string, draftId: string) {
  return useMutation({
    mutationFn: () =>
      apiRequest<PlanDraftValidationResponse>({
        endpoint: planEndpoint.validateDraft(planId, draftId),
        method: "POST",
      }),
  })
}

export function usePublishPlanDraft(planId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      draftId,
      planRevision,
      draftRevision,
      changeSummary,
    }: {
      draftId: string
      planRevision: number
      draftRevision: number
      changeSummary?: string | null
    }) =>
      apiRequest({
        endpoint: planEndpoint.publishDraft(planId, draftId),
        method: "POST",
        body: {
          plan_revision: planRevision,
          draft_revision: draftRevision,
          change_summary: changeSummary ?? null,
        },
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

export function useCreateLicenseDraft(licenseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: LicenseDraftCreatePayload
      idempotencyKey?: string
    }) =>
      apiRequest<LicenseDraftResponse>({
        endpoint: licenseEndpoint.createDraft(licenseId),
        method: "POST",
        body,
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.all() })
    },
  })
}

export function useUpdateLicenseDraft(licenseId: string, draftId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: LicenseDraftUpdatePayload) =>
      apiRequest<LicenseDraftResponse>({
        endpoint: licenseEndpoint.updateDraft(licenseId, draftId),
        method: "PATCH",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.all() })
    },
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

export function useAbandonLicenseDraft(licenseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (draftId: string) =>
      apiRequest({
        endpoint: licenseEndpoint.abandonDraft(licenseId, draftId),
        method: "POST",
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

export function useCreateSigningRequest(licenseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (revisionNumber: number) =>
      apiRequest({
        endpoint: licenseEndpoint.createSigningRequest(
          licenseId,
          revisionNumber
        ),
        method: "POST",
        body: {
          idempotency_key: crypto.randomUUID(),
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: licenseQueryKey.artifacts(licenseId) })
    },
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
