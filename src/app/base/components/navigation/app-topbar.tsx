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

export function AppTopbar() {
  const { theme, setTheme } = useTheme()

  return (
    <nav className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b bg-sidebar p-2">
      <SidebarTrigger />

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
