import type { ReactNode } from "react"
import { ThemeProvider } from "./theme/theme-provider"
import { TanstackProvider } from "./tanstack/tanstack-provider"
import { BrowserRouter } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { NuqsAdapter } from "nuqs/adapters/react-router/v7"

export default function Provider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <TooltipProvider>
          <TanstackProvider>
            <NuqsAdapter>{children}</NuqsAdapter>
          </TanstackProvider>
        </TooltipProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
