import { useSigningKeys } from "@/app/base/hook/use-license"
import { useSetBreadcrumb } from "@/app/base/hook/use-set-breadcrumb"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { KeyIcon } from "@phosphor-icons/react"

export default function SigningPage() {
  useSetBreadcrumb([{ label: "Signing & Keys" }])

  const { data: keys = [], isLoading } = useSigningKeys()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
          <KeyIcon className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Signing & Keys
          </h1>
          <p className="text-sm text-muted-foreground">
            Active and historical Ed25519 public signing keys managed by the
            licensing backend.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Key ID</TableHead>
              <TableHead>Algorithm</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  Loading signing keys...
                </TableCell>
              </TableRow>
            ) : keys.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No signing keys registered yet. Sign a license revision to
                  register the active backend key.
                </TableCell>
              </TableRow>
            ) : (
              keys.map((k) => (
                <TableRow key={k.key_id}>
                  <TableCell className="font-mono text-sm font-medium">
                    {k.key_id}
                  </TableCell>
                  <TableCell className="text-sm">{k.algorithm}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        k.status === "active_for_signing" ||
                        k.status === "active"
                          ? "default"
                          : "secondary"
                      }
                      className="capitalize"
                    >
                      {k.status.replace(/_/g, " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(k.created_at).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
