import { useLocation } from "react-router-dom"
import { BASE_ROUTE } from "../const/route"

export const useIsPathActive = (to: string) => {
  const location = useLocation()

  return (
    location.pathname === to ||
    (to !== BASE_ROUTE.base && location.pathname.startsWith(to))
  )
}
