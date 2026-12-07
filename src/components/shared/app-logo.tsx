import { BASE_ROUTE } from "@/app/base/const/route"
import { LinktreeLogoIcon } from "@phosphor-icons/react"
import { Link } from "react-router-dom"

export function AppLogo() {
  return (
    <Link to={BASE_ROUTE.base} className="flex items-center gap-2 text-xl">
      <LinktreeLogoIcon size={28} weight="bold" className="text-primary" />
      Licence Tree
    </Link>
  )
}
