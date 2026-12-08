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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { IssuedLicenceTypes } from "../../types/issued-licence-types"
import { funcDate } from "../../func/func-date"

const columnHelper = createColumnHelper<
  DataTableFeatures,
  IssuedLicenceTypes & {
    action: any
  }
>()

const statusColors: Record<IssuedLicenceTypes["status"], string> = {
  Active:
    "bg-teal-500/15 text-teal-600 hover:bg-teal-500/25 border-teal-500/20 dark:text-teal-400",
  Revoked:
    "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/20 dark:text-amber-400",
  Expired:
    "bg-red-500/15 text-red-600 hover:bg-red-500/25 border-red-500/20 dark:text-red-400",
}

export const issuedLicenceColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Ref-Name",
    cell: (info) => {
      const issuedLicence = info.row?.original
      return (
        <div className="group flex cursor-pointer items-center gap-2">
          <div className="flex flex-col">
            <h3
              className="underline-offset-4 group-hover:text-primary group-hover:underline"
              title={issuedLicence?.name}
            >
              {funcTrunc(issuedLicence?.name, 24)}
            </h3>
            <span
              className="text-xs text-muted-foreground"
              title={issuedLicence?.remark}
            >
              {funcTrunc(issuedLicence?.remark || "no-remark", 24)}
            </span>
          </div>
        </div>
      )
    },
  }),

  columnHelper.accessor("client", {
    header: "Client",
    cell: (info) => {
      const client = info.row?.original.client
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
              {funcTrunc(client?.email, 24)}
            </span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("product", {
    header: "Product",
    cell: (info) => {
      const product = info.row?.original.product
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
              {funcTrunc(product?.description, 24)}
            </span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("licence", {
    header: "Licence",
    cell: (info) => {
      const licence = info.row?.original.licence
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
              {funcTrunc(licence?.description, 24)}
            </span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("expiresAt", {
    header: "Date",
    cell: (info) => {
      const issuedAt = info.row?.original?.issuedAt
      const expiresAt = info.row?.original?.expiresAt
      return (
        <div className="flex flex-col text-xs font-medium text-muted-foreground">
          <div>
            iss: <span>{funcDate(issuedAt)?.toString()}</span>
          </div>
          <div>
            exp: <span>{funcDate(expiresAt)?.toString()}</span>
          </div>
        </div>
      )
    },
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => {
      const status = info.getValue() as IssuedLicenceTypes["status"]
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
