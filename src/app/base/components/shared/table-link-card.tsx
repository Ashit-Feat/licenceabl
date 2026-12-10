import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { funcTrunc } from "../../func/func-trunc"
import { Link } from "react-router-dom"

export function TableLinkCard({
  to,
  logo,
  title,
  description,
}: {
  to: string
  logo?: string | File
  title: string
  description?: string
}) {
  return (
    <Link to={to} className="group flex cursor-pointer items-center gap-2">
      {logo ? (
        <Avatar className="size-10 p-2">
          <AvatarImage
            src={typeof logo == "string" ? logo : ""}
            className="object-contain"
          />
          <AvatarFallback>{funcTrunc(title, 1)?.toUpperCase()}</AvatarFallback>
        </Avatar>
      ) : null}
      <div className="flex flex-col">
        <h3
          className="underline-offset-4 group-hover:text-primary group-hover:underline"
          title={title}
        >
          {funcTrunc(title, 24)}
        </h3>
        {description ? (
          <span className="text-xs text-muted-foreground" title={description}>
            {funcTrunc(description, 48)}
          </span>
        ) : null}
      </div>
    </Link>
  )
}
