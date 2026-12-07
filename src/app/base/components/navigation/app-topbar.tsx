import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useTheme } from "@/provider/theme/theme-provider"
import { CircleHalfIcon } from "@phosphor-icons/react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Kbd } from "@/components/ui/kbd"
import { AppBreadcrumb } from "./app-breadcrumb"

export function AppTopbar() {
  const { theme, setTheme } = useTheme()

  return (
    <nav className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background p-2">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <AppBreadcrumb />
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme == "dark" ? "light" : "dark")}
          >
            <CircleHalfIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          key <Kbd>t</Kbd>
        </TooltipContent>
      </Tooltip>
    </nav>
  )
}
