import { cn } from "cn"

export function NoData({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center p-8",
        className
      )}
    >
      <img
        alt="No Data"
        src="/no-data.svg"
        className="max-h-80 object-contain"
      />
    </div>
  )
}
