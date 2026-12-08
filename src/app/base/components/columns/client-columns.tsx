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

const columnHelper = createColumnHelper<
  DataTableFeatures,
  ClientTypes & {
    action: any
  }
>()

export const ClientColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Name",
    cell: (info) => funcTrunc(info.getValue(), 16),
  }),
  columnHelper.accessor("action", {
    header: "Action",
    cell: () => {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <DotsThreeOutlineVerticalIcon size={32} weight="fill" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent></DropdownMenuContent>
        </DropdownMenu>
      )
    },
  }),
])
