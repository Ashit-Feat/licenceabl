import { createColumnHelper } from "@tanstack/react-table"
import { type DataTableFeatures } from "../../types/data-table-types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { funcTrunc } from "../../func/func-trunc"
import { DotsThreeOutlineVerticalIcon } from "@phosphor-icons/react"
import type { LicenceTypes } from "../../types/licence-types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const columnHelper = createColumnHelper<
  DataTableFeatures,
  LicenceTypes & {
    action: any
  }
>()

const statusColors: Record<LicenceTypes["status"], string> = {
  Active:
    "bg-teal-500/15 text-teal-600 hover:bg-teal-500/25 border-teal-500/20 dark:text-teal-400",
  Inactive:
    "bg-red-500/15 text-red-600 hover:bg-red-500/25 border-red-500/20 dark:text-red-400",
}

export const LicenceColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Licence",
    cell: (info) => {
      const licence = info.row?.original
      return (
        <div className="group flex cursor-pointer items-center gap-2">
          <Avatar className="size-10 p-2">
            <AvatarImage src={licence?.logo} className="object-contain" />
            <AvatarFallback>
              {funcTrunc(licence?.name, 2)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <h3
              className="underline-offset-4 group-hover:text-primary group-hover:underline"
              title={licence?.name}
            >
              {funcTrunc(licence?.name, 24)}
            </h3>
            <span
              className="text-xs text-muted-foreground"
              title={licence?.description}
            >
              {funcTrunc(licence?.description, 48)}
            </span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("price", {
    header: "Price",
    cell: (info) => <span className="text-sm">${info.getValue()}</span>,
  }),
  columnHelper.accessor("billingCycle", {
    header: "BillingCycle",
    cell: (info) => (
      <span className="text-sm text-muted-foreground">{info.getValue()}</span>
    ),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => {
      const status = info.getValue() as LicenceTypes["status"]
      return (
        <Badge
          variant="outline"
          className={`font-medium capitalize shadow-none ${statusColors[status]}`}
        >
          {status}
        </Badge>
      )
    },
  }),
  columnHelper.accessor("action", {
    header: "Action",
    cell: () => {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
            >
              <DotsThreeOutlineVerticalIcon size={32} weight="fill" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent></DropdownMenuContent>
        </DropdownMenu>
      )
    },
  }),
])
