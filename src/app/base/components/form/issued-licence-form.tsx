import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import type { ReactNode } from "react"

export function IssuedLicenceForm({
  children,
  open,
  onOpenChange,
}: {
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent>{/* form fields */}</SheetContent>
    </Sheet>
  )
}
