import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { BookOpenTextIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { useMemo, useState } from "react"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import {
  useCatalogCountingRules,
  useCatalogEnforcementInventory,
  useCatalogEntitlements,
  useCatalogLifecycleMatrix,
} from "../hook/use-catalog"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

type CatalogTab =
  | "entitlements"
  | "counting"
  | "lifecycle"
  | "enforcement"

const LIFECYCLE_STATES = [
  "pending_activation",
  "active",
  "grace",
  "expired",
  "suspended",
  "revoked",
] as const

export function CatalogPage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    { label: "Entitlement Catalog" },
  ])

  const [activeTab, setActiveTab] = useState<CatalogTab>("entitlements")
  const [search, setSearch] = useState("")

  const entitlementsQuery = useCatalogEntitlements()
  const countingQuery = useCatalogCountingRules()
  const lifecycleQuery = useCatalogLifecycleMatrix()
  const enforcementQuery = useCatalogEnforcementInventory()

  const normalizedSearch = search.trim().toLowerCase()

  const filteredEntitlements = useMemo(() => {
    const items = entitlementsQuery.data ?? []
    if (!normalizedSearch) {
      return items
    }
    return items.filter(
      (item) =>
        item.key.toLowerCase().includes(normalizedSearch) ||
        item.display_name.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch)
    )
  }, [entitlementsQuery.data, normalizedSearch])

  const filteredCounting = useMemo(() => {
    const items = countingQuery.data ?? []
    if (!normalizedSearch) {
      return items
    }
    return items.filter(
      (item) =>
        item.subject.toLowerCase().includes(normalizedSearch) ||
        item.rule_summary.toLowerCase().includes(normalizedSearch) ||
        item.entitlement_keys.some((k) =>
          k.toLowerCase().includes(normalizedSearch)
        )
    )
  }, [countingQuery.data, normalizedSearch])

  const filteredLifecycle = useMemo(() => {
    const items = lifecycleQuery.data ?? []
    if (!normalizedSearch) {
      return items
    }
    return items.filter(
      (item) =>
        item.operation.toLowerCase().includes(normalizedSearch) ||
        item.notes.toLowerCase().includes(normalizedSearch)
    )
  }, [lifecycleQuery.data, normalizedSearch])

  const filteredEnforcement = useMemo(() => {
    const items = enforcementQuery.data ?? []
    if (!normalizedSearch) {
      return items
    }
    return items.filter(
      (item) =>
        item.entitlement_key.toLowerCase().includes(normalizedSearch) ||
        item.enforcement_location.toLowerCase().includes(normalizedSearch) ||
        item.measurement_method.toLowerCase().includes(normalizedSearch)
    )
  }, [enforcementQuery.data, normalizedSearch])

  const activeError =
    activeTab === "entitlements"
      ? entitlementsQuery.error
      : activeTab === "counting"
        ? countingQuery.error
        : activeTab === "lifecycle"
          ? lifecycleQuery.error
          : enforcementQuery.error

  const isLoading =
    activeTab === "entitlements"
      ? entitlementsQuery.isLoading
      : activeTab === "counting"
        ? countingQuery.isLoading
        : activeTab === "lifecycle"
          ? lifecycleQuery.isLoading
          : enforcementQuery.isLoading

  return (
    <PageWrapper>
      <PageHeader
        title="Entitlement Catalog"
        description="Authoritative Agentabl entitlement definitions, counting rules, lifecycle matrix, and enforcement points."
        icon={<BookOpenTextIcon />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={activeTab === "entitlements" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("entitlements")}
          >
            Entitlements ({entitlementsQuery.data?.length ?? 0})
          </Button>
          <Button
            type="button"
            variant={activeTab === "counting" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("counting")}
          >
            Counting Rules ({countingQuery.data?.length ?? 0})
          </Button>
          <Button
            type="button"
            variant={activeTab === "lifecycle" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("lifecycle")}
          >
            Lifecycle Matrix ({lifecycleQuery.data?.length ?? 0})
          </Button>
          <Button
            type="button"
            variant={activeTab === "enforcement" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("enforcement")}
          >
            Enforcement ({enforcementQuery.data?.length ?? 0})
          </Button>
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter catalog..."
            className="pl-9"
          />
        </div>
      </div>

      <FormErrorAlert error={activeError} />

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="size-6" />
        </div>
      ) : activeTab === "entitlements" ? (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key &amp; Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type / Scope</TableHead>
                <TableHead>Policy / Period</TableHead>
                <TableHead>Constraints</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntitlements.map((item) => (
                <TableRow key={item.key}>
                  <TableCell className="max-w-md whitespace-normal">
                    <div className="font-medium">{item.display_name}</div>
                    <code className="text-xs text-muted-foreground">
                      {item.key}
                    </code>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.category}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div>
                      {item.value_type} ({item.unit})
                    </div>
                    <div className="text-muted-foreground">
                      scope: {item.scope}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div>{item.default_enforcement_policy}</div>
                    <div className="text-muted-foreground">
                      {item.default_accounting_period}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {!item.editable_in_plan && (
                        <Badge variant="secondary">
                          Fixed: {item.fixed_structural_value}
                        </Badge>
                      )}
                      {item.supports_unlimited && (
                        <Badge variant="outline">Unlimited OK</Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : activeTab === "counting" ? (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Entitlement Keys</TableHead>
                <TableHead>Quota</TableHead>
                <TableHead>Rule Summary</TableHead>
                <TableHead>Release Behavior</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCounting.map((rule) => (
                <TableRow key={rule.subject}>
                  <TableCell className="font-mono text-xs font-medium">
                    {rule.subject}
                  </TableCell>
                  <TableCell className="max-w-xs whitespace-normal">
                    <div className="flex flex-wrap gap-1">
                      {rule.entitlement_keys.map((key) => (
                        <Badge key={key} variant="outline" className="font-mono">
                          {key}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        rule.counts_toward_quota ? "default" : "secondary"
                      }
                    >
                      {rule.counts_toward_quota ? "Counts" : "Excluded"}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-sm whitespace-normal text-xs">
                    {rule.rule_summary}
                  </TableCell>
                  <TableCell className="max-w-sm whitespace-normal text-xs text-muted-foreground">
                    {rule.release_behavior}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : activeTab === "lifecycle" ? (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Operation</TableHead>
                {LIFECYCLE_STATES.map((state) => (
                  <TableHead key={state} className="text-center text-xs">
                    {state}
                  </TableHead>
                ))}
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLifecycle.map((rule) => (
                <TableRow key={rule.operation}>
                  <TableCell className="font-mono text-xs font-medium">
                    {rule.operation}
                  </TableCell>
                  {LIFECYCLE_STATES.map((state) => {
                    const allowed = Boolean(rule.allowed_in[state])
                    return (
                      <TableCell key={state} className="text-center">
                        <Badge variant={allowed ? "default" : "secondary"}>
                          {allowed ? "Allow" : "Deny"}
                        </Badge>
                      </TableCell>
                    )
                  })}
                  <TableCell className="max-w-xs whitespace-normal text-xs text-muted-foreground">
                    {rule.notes}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entitlement Key</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Measurement Method</TableHead>
                <TableHead>Enforcement Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEnforcement.map((item) => (
                <TableRow key={item.entitlement_key}>
                  <TableCell className="font-mono text-xs font-medium">
                    {item.entitlement_key}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.ownership_scope}</Badge>
                  </TableCell>
                  <TableCell className="max-w-sm whitespace-normal text-xs">
                    {item.measurement_method}
                  </TableCell>
                  <TableCell className="max-w-sm whitespace-normal text-xs text-muted-foreground">
                    {item.enforcement_location}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageWrapper>
  )
}
