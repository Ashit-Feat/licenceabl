import { Fragment } from "react"
import { Link } from "react-router-dom"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import { useBreadcrumb } from "../../hook/use-breadcrumb"

export function AppBreadcrumb() {
  const { breadcrumbs } = useBreadcrumb()

  if (!breadcrumbs?.length) return null

  const shouldCollapse = breadcrumbs.length >= 4

  const visibleBreadcrumbs = shouldCollapse
    ? [breadcrumbs[0], ...breadcrumbs.slice(-2)]
    : breadcrumbs

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap whitespace-nowrap">
        {visibleBreadcrumbs.map((crumb, idx) => {
          const isLast = idx === visibleBreadcrumbs.length - 1
          return (
            <Fragment key={`${crumb.label}-${idx}`}>
              {idx > 0 && <BreadcrumbSeparator />}
              {shouldCollapse && idx === 1 && (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbEllipsis />
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              )}
              <BreadcrumbItem className="min-w-0">
                {isLast ? (
                  <BreadcrumbPage className="max-w-32 truncate">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link
                      to={crumb.href ?? "#"}
                      className="max-w-32 truncate underline-offset-4 hover:underline"
                    >
                      {crumb.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
