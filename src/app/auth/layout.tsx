import { Outlet } from "react-router-dom"
import { AuthFormSideBlock } from "./components/shared/auth-form-side-block"

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="grid min-h-svh w-full lg:grid-cols-2">
        <Outlet />
        <AuthFormSideBlock />
      </div>
    </div>
  )
}
