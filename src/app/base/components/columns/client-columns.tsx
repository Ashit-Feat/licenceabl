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
import type { ClientTypes } from "../../types/client-types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const columnHelper = createColumnHelper<
  DataTableFeatures,
  ClientTypes & {
    action: any
  }
>()

const statusColors: Record<ClientTypes["status"], string> = {
  Active:
    "bg-teal-500/15 text-teal-600 hover:bg-teal-500/25 border-teal-500/20 dark:text-teal-400",
  Onboarding:
    "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/20 dark:text-amber-400",
  Inactive:
    "bg-red-500/15 text-red-600 hover:bg-red-500/25 border-red-500/20 dark:text-red-400",
}

export const ClientColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Client",
    cell: (info) => {
      const client = info.row?.original
      return (
        <div className="group flex cursor-pointer items-center gap-2">
          <Avatar className="size-10 p-2">
            <AvatarImage src={client?.logo} className="object-contain" />
            <AvatarFallback>
              {funcTrunc(client?.name, 2)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <h3
              className="underline-offset-4 group-hover:text-primary group-hover:underline"
              title={client?.name}
            >
              {funcTrunc(client?.name, 24)}
            </h3>
            <span
              className="text-xs text-muted-foreground"
              title={client?.email}
            >
              {funcTrunc(client?.email, 48)}
            </span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("industry", {
    header: "Industry",
    cell: (info) => <span className="text-sm">{info.getValue()}</span>,
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => {
      const status = info.getValue() as ClientTypes["status"]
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
