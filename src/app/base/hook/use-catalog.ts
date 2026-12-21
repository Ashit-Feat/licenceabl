import { apiRequest } from "@/lib/api-client"
import { useQuery } from "@tanstack/react-query"
import { catalogEndpoint } from "../const/endpoint"
import { catalogQueryKey } from "../const/query-key"
import type {
  CountingRule,
  EnforcementPoint,
  EntitlementDefinition,
  LifecycleOperationRule,
} from "../types/catalog-types"

export function useCatalogEntitlements() {
  return useQuery({
    queryKey: catalogQueryKey.entitlements(),
    queryFn: () =>
      apiRequest<EntitlementDefinition[]>({
        endpoint: catalogEndpoint.entitlements,
        method: "GET",
      }),
    staleTime: 1000 * 60 * 10,
  })
}

export function useCatalogCountingRules() {
  return useQuery({
    queryKey: catalogQueryKey.countingRules(),
    queryFn: () =>
      apiRequest<CountingRule[]>({
        endpoint: catalogEndpoint.countingRules,
        method: "GET",
      }),
    staleTime: 1000 * 60 * 10,
  })
}

export function useCatalogLifecycleMatrix() {
  return useQuery({
    queryKey: catalogQueryKey.lifecycleMatrix(),
    queryFn: () =>
      apiRequest<LifecycleOperationRule[]>({
        endpoint: catalogEndpoint.lifecycleMatrix,
        method: "GET",
      }),
    staleTime: 1000 * 60 * 10,
  })
}

export function useCatalogEnforcementInventory() {
  return useQuery({
    queryKey: catalogQueryKey.enforcementInventory(),
    queryFn: () =>
      apiRequest<EnforcementPoint[]>({
        endpoint: catalogEndpoint.enforcementInventory,
        method: "GET",
      }),
    staleTime: 1000 * 60 * 10,
  })
}
