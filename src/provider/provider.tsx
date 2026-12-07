import type { ReactNode } from "react"
import { ThemeProvider } from "./theme/theme-provider"
import { BrowserRouter } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { BreadcrumbProvider } from "@/app/base/provider/breadcrumb-provider"

export default function Provider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <TooltipProvider>
          <BreadcrumbProvider>{children}</BreadcrumbProvider>
        </TooltipProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
