import { createColumnHelper } from "@tanstack/react-table"
import { type DataTableFeatures } from "../../types/data-table-types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { DotsThreeOutlineVerticalIcon } from "@phosphor-icons/react"
import { Badge } from "@/components/ui/badge"
import type { IssuedLicenceTypes } from "../../types/issued-licence-types"
import { funcDate } from "../../func/func-date"
import { TableLinkCard } from "../shared/table-link-card"
import { BASE_ROUTE } from "../../const/route"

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
        <TableLinkCard
          to={BASE_ROUTE.issuedLicenceDetail(issuedLicence.id)}
          title={issuedLicence?.name}
          description={issuedLicence?.remark}
        />
      )
    },
  }),

  columnHelper.accessor("client", {
    header: "Client",
    cell: (info) => {
      const client = info.row?.original.client
      return (
        <TableLinkCard
          to={BASE_ROUTE.clientDetail(client.id)}
          title={client?.name}
          description={client?.industry}
          logo={client.logo}
        />
      )
    },
  }),
  columnHelper.accessor("product", {
    header: "Product",
    cell: (info) => {
      const product = info.row?.original.product
      return (
        <TableLinkCard
          to={BASE_ROUTE.productDetail(product.id)}
          title={product?.name}
          description={product?.description}
          logo={product?.logo}
        />
      )
    },
  }),
  columnHelper.accessor("licence", {
    header: "Licence",
    cell: (info) => {
      const licence = info.row?.original.licence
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
