import { createColumnHelper } from "@tanstack/react-table"
import { type DataTableFeatures } from "../../types/data-table-types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { funcTrunc } from "../../func/func-trunc"
import type { ProductTypes } from "../../types/product-types"
import { DotsThreeOutlineVerticalIcon } from "@phosphor-icons/react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const columnHelper = createColumnHelper<
  DataTableFeatures,
  ProductTypes & {
    action: any
  }
>()

const statusColors: Record<ProductTypes["status"], string> = {
  Active:
    "bg-teal-500/15 text-teal-600 hover:bg-teal-500/25 border-teal-500/20 dark:text-teal-400",
  Development:
    "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/20 dark:text-amber-400",
  Stopped:
    "bg-red-500/15 text-red-600 hover:bg-red-500/25 border-red-500/20 dark:text-red-400",
  Archived:
    "bg-zinc-400/15 text-zinc-600 hover:bg-zinc-400/25 border-zinc-400/20 dark:text-zinc-400",
}

export const ProductColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Product",
    cell: (info) => {
      const product = info.row?.original
      return (
        <div className="group flex cursor-pointer items-center gap-2">
          <Avatar className="size-10 p-2">
            <AvatarImage src={product?.logo} className="object-contain" />
            <AvatarFallback>
              {funcTrunc(product?.name, 2)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <h3
              className="underline-offset-4 group-hover:text-primary group-hover:underline"
              title={product?.name}
            >
              {funcTrunc(product?.name, 24)}
            </h3>
            <span
              className="text-xs text-muted-foreground"
              title={product?.description}
            >
              {funcTrunc(product?.description, 48)}
            </span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("version", {
    header: "Version",
    cell: (info) => (
      <span className="text-sm text-muted-foreground">{info.getValue()}</span>
    ),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => {
      const status = info.getValue() as ProductTypes["status"]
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
