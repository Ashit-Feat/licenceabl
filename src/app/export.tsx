import { lazy } from "react"

export const LoginPage = lazy(() =>
  import("./auth/page/login").then((m) => ({
    default: m.LoginPage,
  }))
)
export const SignUpPage = lazy(() =>
  import("./auth/page/sign-up").then((m) => ({
    default: m.SignUpPage,
  }))
)
export const VerifyOtpPage = lazy(() =>
  import("./auth/page/verify-otp").then((m) => ({
    default: m.VerifyOtpPage,
  }))
)
export const ForgotPasswordPage = lazy(() =>
  import("./auth/page/forgot-password").then((m) => ({
    default: m.ForgotPasswordPage,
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
export const LicencePage = lazy(() =>
  import("./base/pages/licence").then((m) => ({
    default: m.LicencePage,
  }))
)
export const IssuedLicencesPage = lazy(() =>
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
export const LicenceDetailPage = lazy(() =>
  import("./base/pages/licence-detail").then((m) => ({
    default: m.LicenceDetailPage,
  }))
)
export const IssuedLicenceDetailPage = lazy(() =>
  import("./base/pages/issued-licence-detail").then((m) => ({
    default: m.IssuedLicenceDetailPage,
  }))
)
