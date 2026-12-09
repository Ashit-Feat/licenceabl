import { createColumnHelper } from "@tanstack/react-table"
import { type DataTableFeatures } from "../../types/data-table-types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { DotsThreeOutlineVerticalIcon } from "@phosphor-icons/react"
import type { LicenceTypes } from "../../types/licence-types"
import { Badge } from "@/components/ui/badge"
import { TableLinkCard } from "../shared/table-link-card"
import { BASE_ROUTE } from "../../const/route"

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
        <TableLinkCard
          to={BASE_ROUTE.licenceDetail(licence.id)}
          title={licence?.name}
          description={licence?.description}
          logo={licence?.logo}
        />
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
