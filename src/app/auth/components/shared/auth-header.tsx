import { BASE_ROUTE } from "@/app/base/const/route"
import { Link } from "react-router-dom"

export function AuthHeader() {
  return (
    <div className="flex justify-center gap-2 md:justify-start">
      <Link to={BASE_ROUTE.base} className="w-32">
        <img
          fetchPriority="high"
          src="/logo.svg"
          alt="Licencing by featsystems"
        />
      </Link>
    </div>
  )
}
