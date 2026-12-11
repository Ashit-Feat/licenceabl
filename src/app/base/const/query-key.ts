export const productQueryKey = {
  all: (query?: Record<string, any>) => ["products", query],
  detail: (id: string) => ["product", id],
}
