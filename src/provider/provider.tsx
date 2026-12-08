import type { ReactNode } from "react"
import { ThemeProvider } from "./theme/theme-provider"
import { BrowserRouter } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { BreadcrumbProvider } from "@/app/base/provider/breadcrumb-provider"
import { NuqsAdapter } from "nuqs/adapters/react"

export default function Provider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <TooltipProvider>
          <BreadcrumbProvider>
            <NuqsAdapter>{children}</NuqsAdapter>
          </BreadcrumbProvider>
        </TooltipProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
