import { apiRequest, type QueryParams } from "@/lib/api-client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { customerEndpoint } from "../const/endpoint"
import { customerQueryKey } from "../const/query-key"
import type {
  AgreementReferenceCreatePayload,
  AgreementReferenceResponse,
  CustomerActivatePayload,
  CustomerContactCreatePayload,
  CustomerContactResponse,
  CustomerContactUpdatePayload,
  CustomerCreatePayload,
  CustomerLicenseListResponse,
  CustomerListParams,
  CustomerListResponse,
  CustomerOptionsResponse,
  CustomerResponse,
  CustomerStatusReasonPayload,
  CustomerUpdatePayload,
  PrimaryContactSelectPayload,
} from "../types/customer-types"

export function useCustomerOptions() {
  return useQuery({
    queryKey: customerQueryKey.options(),
    queryFn: () =>
      apiRequest<CustomerOptionsResponse>({
        endpoint: customerEndpoint.options,
        method: "GET",
      }),
    staleTime: 1000 * 60 * 10,
  })
}

export function useCustomers(params: CustomerListParams = {}) {
  return useQuery({
    queryKey: customerQueryKey.list(params as Record<string, unknown>),
    queryFn: () =>
      apiRequest<CustomerListResponse>({
        endpoint: customerEndpoint.list,
        method: "GET",
        params: params as QueryParams,
      }),
  })
}

export function useCustomer(customerId: string) {
  return useQuery({
    queryKey: customerQueryKey.detail(customerId),
    queryFn: () =>
      apiRequest<CustomerResponse>({
        endpoint: customerEndpoint.detail(customerId),
        method: "GET",
      }),
    enabled: Boolean(customerId),
  })
}

export function useCreateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: CustomerCreatePayload
      idempotencyKey?: string
    }) =>
      apiRequest<CustomerResponse>({
        endpoint: customerEndpoint.create,
        method: "POST",
        body,
        idempotencyKey,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: customerQueryKey.all() })
    },
  })
}

export function useUpdateCustomer(customerId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerUpdatePayload) =>
      apiRequest<CustomerResponse>({
        endpoint: customerEndpoint.update(customerId),
        method: "PATCH",
        body,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(customerQueryKey.detail(customerId), updated)
      void qc.invalidateQueries({ queryKey: customerQueryKey.all() })
    },
  })
}

export type CustomerStatusAction =
  | "activate"
  | "deactivate"
  | "archive"
  | "restore"

export function useTransitionCustomerStatus(customerId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      action,
      body,
    }: {
      action: CustomerStatusAction
      body: CustomerActivatePayload | CustomerStatusReasonPayload
    }) =>
      apiRequest<CustomerResponse>({
        endpoint: customerEndpoint[action](customerId),
        method: "POST",
        body,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(customerQueryKey.detail(customerId), updated)
      void qc.invalidateQueries({ queryKey: customerQueryKey.all() })
    },
  })
}

export function useCustomerContacts(
  customerId: string,
  includeInactive = true
) {
  return useQuery({
    queryKey: customerQueryKey.contacts(customerId, includeInactive),
    queryFn: () =>
      apiRequest<CustomerContactResponse[]>({
        endpoint: customerEndpoint.contacts(customerId),
        method: "GET",
        params: { include_inactive: includeInactive },
      }),
    enabled: Boolean(customerId),
  })
}

export function useCreateCustomerContact(customerId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerContactCreatePayload) =>
      apiRequest<CustomerContactResponse>({
        endpoint: customerEndpoint.contacts(customerId),
        method: "POST",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ["customers", "contacts", customerId],
      })
      void qc.invalidateQueries({
        queryKey: customerQueryKey.detail(customerId),
      })
    },
  })
}

export function useUpdateCustomerContact(customerId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      contactId,
      body,
    }: {
      contactId: string
      body: CustomerContactUpdatePayload
    }) =>
      apiRequest<CustomerContactResponse>({
        endpoint: customerEndpoint.updateContact(customerId, contactId),
        method: "PATCH",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ["customers", "contacts", customerId],
      })
      void qc.invalidateQueries({
        queryKey: customerQueryKey.detail(customerId),
      })
    },
  })
}

export function useSelectPrimaryContact(customerId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: PrimaryContactSelectPayload) =>
      apiRequest<CustomerContactResponse>({
        endpoint: customerEndpoint.primaryContact(customerId),
        method: "PUT",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ["customers", "contacts", customerId],
      })
      void qc.invalidateQueries({
        queryKey: customerQueryKey.detail(customerId),
      })
    },
  })
}

export function useCustomerAgreementReferences(customerId: string) {
  return useQuery({
    queryKey: customerQueryKey.agreements(customerId),
    queryFn: () =>
      apiRequest<AgreementReferenceResponse[]>({
        endpoint: customerEndpoint.agreementReferences(customerId),
        method: "GET",
      }),
    enabled: Boolean(customerId),
  })
}

export function useCreateAgreementReference(customerId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: AgreementReferenceCreatePayload) =>
      apiRequest<AgreementReferenceResponse>({
        endpoint: customerEndpoint.agreementReferences(customerId),
        method: "POST",
        body,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: customerQueryKey.agreements(customerId),
      })
    },
  })
}

export function useCustomerLicenses(
  customerId: string,
  params: { limit?: number; offset?: number } = {}
) {
  return useQuery({
    queryKey: customerQueryKey.licenses(customerId, params),
    queryFn: () =>
      apiRequest<CustomerLicenseListResponse>({
        endpoint: customerEndpoint.licenses(customerId),
        method: "GET",
        params,
      }),
    enabled: Boolean(customerId),
  })
}
