import { LazyElement } from "@/components/shared/lazy-element"
import { Navigate, Route, Routes } from "react-router-dom"
import { AUTH_ROUTE } from "./auth/const/route"
import AuthLayout from "./auth/layout"
import { BASE_ROUTE } from "./base/const/route"
import BaseLayout from "./base/layout"
import {
  ChangePasswordPage,
  ClientDetailPage,
  ClientPage,
  DashboardPage,
  IssuedLicenceDetailPage,
  IssuedLicencesPage,
  LicenceDetailPage,
  LicencePage,
  LoginPage,
  MfaVerifyPage,
  ProductDetailPage,
  ProductPage,
  SetPasswordPage,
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
          path={BASE_ROUTE.licence}
          element={
            <LazyElement>
              <LicencePage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.issuedLicences}
          element={
            <LazyElement>
              <IssuedLicencesPage />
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
          path={BASE_ROUTE.licenceDetail()}
          element={
            <LazyElement>
              <LicenceDetailPage />
            </LazyElement>
          }
        />
        <Route
          path={BASE_ROUTE.issuedLicenceDetail()}
          element={
            <LazyElement>
              <IssuedLicenceDetailPage />
            </LazyElement>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to={BASE_ROUTE.base} replace />} />
    </Routes>
  )
}
