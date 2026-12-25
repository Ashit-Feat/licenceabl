import { lazy } from "react"
import { LazyElement } from "@/components/shared/lazy-element"
import { Navigate, Route, Routes } from "react-router-dom"

const AuditPage = lazy(() => import("./base/pages/audit"))
const InstallationsPage = lazy(() => import("./base/pages/installations"))
const LicensesPage = lazy(() => import("./base/pages/licenses"))
const PlansPage = lazy(() => import("./base/pages/plans"))
const PlanDetailPage = lazy(() => import("./base/pages/plan-detail"))
const SigningPage = lazy(() => import("./base/pages/signing"))
import { AUTH_ROUTE } from "./auth/const/route"
import AuthLayout from "./auth/layout"
import { BASE_ROUTE } from "./base/const/route"
import BaseLayout from "./base/layout"
import {
  CatalogPage,
  ChangePasswordPage,
  ClientDetailPage,
  ClientPage,
  DashboardPage,
  IssuedLicenseDetailPage,
  IssuedLicensesPage,
  LicenseDetailPage,
  LoginPage,
  MfaVerifyPage,
  ProductDetailPage,
  ProductPage,
  SetPasswordPage,
  StaffPage,
} from "./export"

export default function AppRoute() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={BASE_ROUTE.base} replace />} />

      <Route element={<AuthLayout />}>
        <Route
          path={AUTH_ROUTE.base}
          element={<Navigate to={AUTH_ROUTE.login} replace />}
        />
        <Route
          path={AUTH_ROUTE.login}
          element={
            <LazyElement>
              <LoginPage />
            </LazyElement>
          }
        />
        <Route
          path={AUTH_ROUTE.mfaVerify}
          element={
            <LazyElement>
              <MfaVerifyPage />
            </LazyElement>
          }
        />
        <Route
          path={AUTH_ROUTE.changePassword}
          element={
            <LazyElement>
              <ChangePasswordPage />
            </LazyElement>
          }
        />
        <Route
          path={AUTH_ROUTE.setPassword}
          element={
            <LazyElement>
              <SetPasswordPage />
            </LazyElement>
          }
        />
      </Route>

      <Route element={<BaseLayout />}>
        <Route
          path={BASE_ROUTE.base}
          element={
            <LazyElement>
              <DashboardPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.product}
          element={
            <LazyElement>
              <ProductPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.client}
          element={
            <LazyElement>
              <ClientPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.licenses}
          element={
            <LazyElement>
              <LicensesPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.issuedLicenses}
          element={
            <LazyElement>
              <IssuedLicensesPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.productDetail()}
          element={
            <LazyElement>
              <ProductDetailPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.clientDetail()}
          element={
            <LazyElement>
              <ClientDetailPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.licenseDetail()}
          element={
            <LazyElement>
              <LicenseDetailPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.issuedLicenseDetail()}
          element={
            <LazyElement>
              <IssuedLicenseDetailPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.catalog}
          element={
            <LazyElement>
              <CatalogPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.staff}
          element={
            <LazyElement>
              <StaffPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.plans}
          element={
            <LazyElement>
              <PlansPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.planDetail()}
          element={
            <LazyElement>
              <PlanDetailPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.installations}
          element={
            <LazyElement>
              <InstallationsPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.signing}
          element={
            <LazyElement>
              <SigningPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.audit}
          element={
            <LazyElement>
              <AuditPage />
            </LazyElement>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to={BASE_ROUTE.base} replace />} />
    </Routes>
  )
}
