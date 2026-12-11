export const productEndpoint = {
  create: "/product",
  update: (id: string) => `/product/${id}`,
  delete: (id: string) => `/product/${id}`,
  getAll: "/product",
  getDetail: (id: string) => `/product/${id}`,
}
