import { Button } from "@/components/ui/button"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"

interface PaginationControlsProps {
  page: number
  pageSize: number
  total: number
  itemCount: number
  isLoading?: boolean
  onPageChange: (nextPage: number) => void
  noun?: string
}

export function PaginationControls({
  page,
  pageSize,
  total,
  itemCount,
  isLoading = false,
  onPageChange,
  noun = "items",
}: PaginationControlsProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const offset = page * pageSize
  const startRow = total === 0 ? 0 : offset + 1
  const endRow = Math.min(offset + itemCount, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
      <span>
        Showing {startRow}–{endRow} of {total} {noun}
      </span>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={page === 0 || isLoading}
          onClick={() => onPageChange(Math.max(0, page - 1))}
        >
          <CaretLeftIcon className="mr-1 size-3.5" />
          Previous
        </Button>
        <span>
          Page {page + 1} of {totalPages}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={page + 1 >= totalPages || isLoading}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <CaretRightIcon className="ml-1 size-3.5" />
        </Button>
      </div>
    </div>
  )
}
