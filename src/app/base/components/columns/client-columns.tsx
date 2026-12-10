import { createColumnHelper } from "@tanstack/react-table"
import { type DataTableFeatures } from "../../types/data-table-types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { DotsThreeOutlineVerticalIcon } from "@phosphor-icons/react"
import type { ClientTypes } from "../../types/client-types"
import { Badge } from "@/components/ui/badge"
import { TableLinkCard } from "../shared/table-link-card"
import { BASE_ROUTE } from "../../const/route"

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
        <TableLinkCard
          to={BASE_ROUTE.clientDetail(client.id)}
          title={client?.name}
          description={client?.email}
          logo={client.logo}
        />
      )
    },
  }),
  columnHelper.accessor("industry", {
    header: "Industry",
    cell: (info) => <span className="text-sm">{info.getValue()}</span>,
  }),
  columnHelper.accessor("phone", {
    header: "Phone",
    cell: (info) => (
      <span className="text-sm text-muted-foreground">{info.getValue()}</span>
    ),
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
