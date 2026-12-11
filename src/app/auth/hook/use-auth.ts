import { useFetch } from "@/hooks/use-fetch"
import { useMutation } from "@tanstack/react-query"
import { authEndpoint } from "../const/endpoint"

export function useSignUp() {
  const f = useFetch()
  return useMutation({
    mutationFn: ({ body }: { body: FormData }) =>
      f({
        endpoint: authEndpoint.signUp,
        method: "POST",
        body,
      }),
  })
}
