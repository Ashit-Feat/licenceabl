import { lazy } from "react"

export const LoginPage = lazy(() =>
  import("./auth/page/login").then((m) => ({
    default: m.LoginPage,
  }))
)
export const MfaVerifyPage = lazy(() =>
  import("./auth/page/mfa-verify").then((m) => ({
    default: m.MfaVerifyPage,
  }))
)
export const ChangePasswordPage = lazy(() =>
  import("./auth/page/change-password").then((m) => ({
    default: m.ChangePasswordPage,
  }))
)
export const SetPasswordPage = lazy(() =>
  import("./auth/page/set-password").then((m) => ({
    default: m.SetPasswordPage,
  }))
)
export const DashboardPage = lazy(() =>
  import("./base/pages/dashboard").then((m) => ({
    default: m.DashboardPage,
  }))
)
export const ProductPage = lazy(() =>
  import("./base/pages/product").then((m) => ({
    default: m.ProductPage,
  }))
)
export const ClientPage = lazy(() =>
  import("./base/pages/client").then((m) => ({
    default: m.ClientPage,
  }))
)
export const LicensePage = lazy(() =>
  import("./base/pages/licence").then((m) => ({
    default: m.LicencePage,
  }))
)
export const IssuedLicensesPage = lazy(() =>
  import("./base/pages/issued-licences").then((m) => ({
    default: m.IssuedLicencesPage,
  }))
)
export const ProductDetailPage = lazy(() =>
  import("./base/pages/product-detail").then((m) => ({
    default: m.ProductDetailPage,
  }))
)
export const ClientDetailPage = lazy(() =>
  import("./base/pages/client-detail").then((m) => ({
    default: m.ClientDetailPage,
  }))
)
export const LicenseDetailPage = lazy(() =>
  import("./base/pages/licence-detail").then((m) => ({
    default: m.LicenceDetailPage,
  }))
)
export const IssuedLicenseDetailPage = lazy(() =>
  import("./base/pages/issued-licence-detail").then((m) => ({
    default: m.IssuedLicenceDetailPage,
  }))
)
export const CatalogPage = lazy(() =>
  import("./base/pages/catalog").then((m) => ({
    default: m.CatalogPage,
  }))
)
export const StaffPage = lazy(() =>
  import("./base/pages/staff").then((m) => ({
    default: m.StaffPage,
  }))
)
export const ModulePlaceholderPage = lazy(() =>
  import("./base/pages/coming-soon").then((m) => ({
    default: m.ModulePlaceholderPage,
  }))
)
