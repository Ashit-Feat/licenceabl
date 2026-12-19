import { AuthProvider } from "@/app/auth/provider/auth-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import type { ReactNode } from "react"
import { BrowserRouter } from "react-router-dom"
import { NuqsAdapter } from "nuqs/adapters/react-router/v7"
import { TanstackProvider } from "./tanstack/tanstack-provider"
import { ThemeProvider } from "./theme/theme-provider"

export default function Provider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <TooltipProvider>
          <TanstackProvider>
            <AuthProvider>
              <NuqsAdapter>{children}</NuqsAdapter>
            </AuthProvider>
          </TanstackProvider>
        </TooltipProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
