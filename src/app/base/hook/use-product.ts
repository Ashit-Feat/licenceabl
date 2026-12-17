import { useFetch } from "@/hooks/use-fetch"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productEndpoint } from "../const/endpoint"
import type { CreateProductPayloadType } from "../types/product-types"
import { productQueryKey } from "../const/query-key"

export function useProductCreate() {
  const f = useFetch()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateProductPayloadType) => {
      const formData = new FormData()
      formData.append("name", body.name)
      formData.append("description", body.description)
      formData.append("version", body.version)
      formData.append("status", body.status)
      if (body.logo instanceof File) {
        formData.append("logo", body.logo)
      }
      return f({
        endpoint: productEndpoint.create,
        method: "POST",
        body: formData,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: productQueryKey.all(),
      })
    },
  })
}
