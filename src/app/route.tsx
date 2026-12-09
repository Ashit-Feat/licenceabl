import { Route, Routes } from "react-router-dom"
import AuthLayout from "./auth/layout"
import { AUTH_ROUTE } from "./auth/const/route"
import BaseLayout from "./base/layout"
import { LoginPage } from "./auth/page/login"
import { SignUpPage } from "./auth/page/sign-up"
import { VerifyOtpPage } from "./auth/page/verify-otp"
import { ForgotPasswordPage } from "./auth/page/forgot-password"
import { DashboardPage } from "./base/pages/dashboard"
import { BASE_ROUTE } from "./base/const/route"
import { ProductPage } from "./base/pages/product"
import { ClientPage } from "./base/pages/client"
import { LicencePage } from "./base/pages/licence"
import { IssuedLicencesPage } from "./base/pages/issued-licences"
import { ProductDetailPage } from "./base/pages/product-detail"
import { ClientDetailPage } from "./base/pages/client-detail"
import { LicenceDetailPage } from "./base/pages/licence-detail"
import { IssuedLicenceDetailPage } from "./base/pages/issued-licence-detail"

export default function AppRoute() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path={AUTH_ROUTE.login} element={<LoginPage />} />
        <Route path={AUTH_ROUTE.signUp} element={<SignUpPage />} />
        <Route
          path={AUTH_ROUTE.forgotPassword}
          element={<ForgotPasswordPage />}
        />
        <Route path={AUTH_ROUTE.verifyOtp} element={<VerifyOtpPage />} />
      </Route>
      <Route element={<BaseLayout />}>
        <Route path={BASE_ROUTE.base} element={<DashboardPage />} />
        <Route path={BASE_ROUTE.product} element={<ProductPage />} />
        <Route path={BASE_ROUTE.client} element={<ClientPage />} />
        <Route path={BASE_ROUTE.licence} element={<LicencePage />} />
        <Route
          path={BASE_ROUTE.issuedLicences}
          element={<IssuedLicencesPage />}
        />
        <Route
          path={BASE_ROUTE.productDetail()}
          element={<ProductDetailPage />}
        />
        <Route
          path={BASE_ROUTE.clientDetail()}
          element={<ClientDetailPage />}
        />
        <Route
          path={BASE_ROUTE.licenceDetail()}
          element={<LicenceDetailPage />}
        />
        <Route
          path={BASE_ROUTE.issuedLicenceDetail()}
          element={<IssuedLicenceDetailPage />}
        />
      </Route>
    </Routes>
  )
}
