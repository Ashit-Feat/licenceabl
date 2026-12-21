import { BASE_ROUTE } from "@/app/base/const/route"
import { Link } from "react-router-dom"

export function AppLogo() {
  return (
    <Link to={BASE_ROUTE.base} className="flex items-center gap-2.5 text-lg">
      <img
        src="/favicons/android-chrome-192x192.png"
        alt="Feat Licensing"
        className="size-7 shrink-0 rounded-md object-contain"
      />
      <span className="font-semibold tracking-tight">Feat Licensing</span>
    </Link>
  )
}
