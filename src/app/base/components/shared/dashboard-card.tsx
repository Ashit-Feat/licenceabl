import { funcTrunc } from "../../func/func-trunc"
import type { DashboardCardTypes } from "../../types/dashboard-types"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar"

export function DashboardCard({ data }: { data: DashboardCardTypes }) {
  return (
    <div className="flex flex-col justify-between gap-6 rounded-xl bg-sidebar p-4">
      <div className="flex flex-col">
        <span className="text-xl font-semibold text-muted-foreground sm:text-2xl">
          {data?.value}
        </span>
        <span className="text-sm font-medium sm:text-base">{data.lable}</span>
      </div>
      <AvatarGroup>
        {data?.items?.map((item) => (
          <Avatar
            className="border-none bg-sidebar p-1 sm:size-10 sm:p-2"
            key={item?.id}
            title={item?.name}
          >
            <AvatarImage
              src={typeof item?.logo == "string" ? item.logo : ""}
              alt={item?.name}
            />
            <AvatarFallback>{funcTrunc(item?.name, 1)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </div>
  )
}
