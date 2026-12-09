import { useMemo, useState } from "react"
import { parseAsBoolean, useQueryState } from "nuqs"
import { useParams } from "react-router-dom"
import {
  ArrowCounterClockwiseIcon,
  BuildingsIcon,
  CalendarBlankIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  EnvelopeSimpleIcon,
  FactoryIcon,
  HandDepositIcon,
  PackageIcon,
  PencilSimpleIcon,
  SealCheckIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { issuedLicences } from "@/temp/data"
import { URL_QUERY_KEY } from "../const/url-query-key"
import { BASE_ROUTE } from "../const/route"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import { PageWrapper } from "../components/shared/page-wrapper"
import { PageHeader } from "../components/shared/page-header"
import { NoData } from "../components/shared/no-data"
import { IssuedLicenceForm } from "../components/form/issued-licence-form"

/* ----------------------------- types & helpers ---------------------------- */

type Status = string

type IssuedLicenceData = {
  id: string
  name: string
  remark?: string
  client: {
    id: string
    name: string
    logo?: string
    email?: string
    industry?: string
    status: Status
  }
  product: {
    id: string
    name: string
    logo?: string
    description?: string
    version?: string
    status: Status
  }
  licence: {
    id: string
    name: string
    logo?: string
    description?: string
    price?: number
    billingCycle?: string
    features?: string[]
    status: Status
  }
  issuedAt: string
  expiresAt: string
  status: Status
}

type NodeKind = "client" | "product" | "licence"

const HAND = "'Caveat', 'Segoe Script', 'Bradley Hand', cursive"

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso))

const fmtMoney = (n?: number) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(n)

function statusTone(status: Status) {
  const s = status.toLowerCase()
  if (s === "active")
    return "bg-emerald-500/10 text-emerald-400 ring-emerald-500/30"
  if (s === "expired" || s === "revoked" || s === "inactive")
    return "bg-red-500/10 text-red-400 ring-red-500/30"
  return "bg-amber-400/10 text-amber-300 ring-amber-400/30"
}

/* --------------------------------- pieces --------------------------------- */

function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${statusTone(status)}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}

/** Logo from the API with a lettered fallback if the image fails to load. */
function Logo({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border bg-background">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          className="size-7 object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-base font-semibold">{name.charAt(0)}</span>
      )}
    </span>
  )
}

type NodeProps = {
  kind: NodeKind
  label: string
  title: string
  meta: string
  logo?: string
  status: Status
  icon: React.ReactNode
  selected: boolean
  onSelect: () => void
}

function TreeNode({
  label,
  title,
  meta,
  logo,
  status,
  icon,
  selected,
  onSelect,
}: NodeProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative w-full min-w-0 rounded-xl border bg-gradient-to-br from-card to-background p-4 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 lg:flex-1 ${
        selected
          ? "border-amber-300/60 shadow-[0_0_0_1px_rgba(252,211,77,0.25),0_12px_40px_-12px_rgba(252,211,77,0.25)]"
          : "hover:-translate-y-0.5 hover:border-foreground/30"
      }`}
    >
      <span
        className="absolute -top-3 left-4 text-lg leading-none text-muted-foreground"
        style={{ fontFamily: HAND }}
      >
        {label}
      </span>
      <div className="flex items-center gap-3">
        <Logo src={logo} name={title} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{title}</p>
          <p className="truncate text-sm text-muted-foreground">{meta}</p>
        </div>
        <span
          className={`transition-colors ${selected ? "text-amber-300" : "text-muted-foreground"}`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <StatusBadge status={status} />
        <span className="text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
          {selected ? "Showing below" : "View details"}
        </span>
      </div>
    </button>
  )
}

/**
 * Hand-drawn connector. Horizontal on large screens, vertical on small ones.
 * The stroke draws itself once on mount (pathLength=1 + dashoffset).
 */
function Connector({ note, delay }: { note: string; delay: number }) {
  const draw = {
    strokeDasharray: 1,
    strokeDashoffset: 1,
    animation: `lic-draw 900ms ease-out ${delay}ms forwards`,
  } as React.CSSProperties

  return (
    <div className="relative flex shrink-0 items-center justify-center py-2 text-muted-foreground lg:w-36 lg:py-0">
      <span
        className="absolute text-center text-lg leading-tight whitespace-nowrap max-lg:left-[calc(50%+34px)] lg:-top-5 lg:left-1/2 lg:-translate-x-1/2"
        style={{ fontFamily: HAND, transform: undefined }}
      >
        <span className="inline-block -rotate-3">{note}</span>
      </span>

      {/* horizontal */}
      <svg
        viewBox="0 0 140 56"
        className="hidden h-14 w-full lg:block"
        fill="none"
        aria-hidden
      >
        <path
          d="M4 36 C 26 4, 40 58, 66 30 S 104 10, 128 28"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          pathLength={1}
          style={draw}
        />
        <path
          d="M114 16 L130 28 L112 38"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          style={{ ...draw, animationDelay: `${delay + 700}ms` }}
        />
      </svg>

      {/* vertical */}
      <svg
        viewBox="0 0 56 84"
        className="h-20 lg:hidden"
        fill="none"
        aria-hidden
      >
        <path
          d="M28 4 C 6 20, 52 34, 26 50 S 14 66, 28 76"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          pathLength={1}
          style={draw}
        />
        <path
          d="M16 64 L28 78 L40 64"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          style={{ ...draw, animationDelay: `${delay + 700}ms` }}
        />
      </svg>
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{children}</dd>
    </div>
  )
}

function CopyId({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        } catch {
          /* clipboard unavailable — ignore */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs transition-colors hover:bg-accent"
      aria-label={`Copy ID ${value}`}
    >
      {copied ? <CheckIcon className="text-emerald-400" /> : <CopyIcon />}
      {copied ? "Copied" : `#${value}`}
    </button>
  )
}

/* ------------------------------ detail panels ----------------------------- */

function DetailPanel({
  kind,
  data,
}: {
  kind: NodeKind
  data: IssuedLicenceData
}) {
  const { client, product, licence } = data

  return (
    <div
      key={kind} // re-mount so the swap animates when selection changes
      className="rounded-xl border bg-card/60 p-5"
      style={{ animation: "lic-swap 220ms ease-out" }}
    >
      {kind === "client" && (
        <>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="font-semibold">About {client.name}</h3>
            <CopyId value={client.id} />
          </div>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Industry">
              <span className="inline-flex items-center gap-1.5">
                <FactoryIcon className="text-muted-foreground" />
                {client.industry ?? "—"}
              </span>
            </Field>
            <Field label="Contact">
              <a
                href={`mailto:${client.email}`}
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
              >
                <EnvelopeSimpleIcon className="text-muted-foreground" />
                {client.email ?? "—"}
              </a>
            </Field>
            <Field label="Account status">
              <StatusBadge status={client.status} />
            </Field>
          </dl>
        </>
      )}

      {kind === "product" && (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-semibold">
              {product.name}{" "}
              <span className="ml-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-normal">
                {product.version}
              </span>
            </h3>
            <CopyId value={product.id} />
          </div>
          <p className="mb-4 max-w-prose text-sm text-muted-foreground">
            {product.description}
          </p>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Version">{product.version ?? "—"}</Field>
            <Field label="Product status">
              <StatusBadge status={product.status} />
            </Field>
          </dl>
        </>
      )}

      {kind === "licence" && (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-semibold">{licence.name} plan</h3>
            <CopyId value={licence.id} />
          </div>
          <p className="mb-4 max-w-prose text-sm text-muted-foreground">
            {licence.description}
          </p>
          <dl className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Price">
              {fmtMoney(licence.price)}{" "}
              <span className="font-normal text-muted-foreground">
                / {licence.billingCycle?.toLowerCase() ?? "cycle"}
              </span>
            </Field>
            <Field label="Billing">{licence.billingCycle ?? "—"}</Field>
            <Field label="Plan status">
              <StatusBadge status={licence.status} />
            </Field>
          </dl>
          {!!licence.features?.length && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {licence.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <CheckCircleIcon
                    weight="fill"
                    className="mt-0.5 shrink-0 text-amber-300"
                  />
                  {f}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

/* ------------------------------- validity bar ------------------------------ */

function Validity({ data }: { data: IssuedLicenceData }) {
  const { daysLeft, pct, expired } = useMemo(() => {
    const start = new Date(data.issuedAt).getTime()
    const end = new Date(data.expiresAt).getTime()
    const now = Date.now()
    const total = Math.max(end - start, 1)
    return {
      daysLeft: Math.ceil((end - now) / 86_400_000),
      pct: Math.min(Math.max(((now - start) / total) * 100, 0), 100),
      expired: now > end,
    }
  }, [data.issuedAt, data.expiresAt])

  const urgent = !expired && daysLeft <= 30
  const bar = expired
    ? "bg-red-400"
    : urgent
      ? "bg-amber-400"
      : "bg-emerald-400"

  return (
    <section className="rounded-xl border bg-gradient-to-br from-card to-background p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarBlankIcon /> Validity
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">
            {expired ? "Expired" : daysLeft}
            {!expired && (
              <span className="ml-2 text-base font-normal text-muted-foreground">
                days left
              </span>
            )}
          </p>
        </div>
        <StatusBadge status={expired ? "Expired" : data.status} />
      </div>

      <div className="relative mt-6 mb-8">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full ${bar}`}
            style={{ width: `${pct}%`, transition: "width 900ms ease-out" }}
          />
        </div>
        {/* "today" marker with handwritten note */}
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${pct}%` }}
        >
          <span className="block size-3.5 rounded-full border-2 border-background bg-foreground" />
          <span
            className="absolute top-5 left-1/2 -translate-x-1/2 text-lg whitespace-nowrap text-muted-foreground"
            style={{ fontFamily: HAND }}
          >
            you are here
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 border-t pt-4">
        <Field label="Issued on">{fmtDate(data.issuedAt)}</Field>
        <Field label="Expires on">{fmtDate(data.expiresAt)}</Field>
      </dl>
    </section>
  )
}

/* ----------------------------------- page ---------------------------------- */

export function IssuedLicenceDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [showFormSheet, setShowFormSheet] = useQueryState(
    URL_QUERY_KEY.issueLicenceFormSheet,
    parseAsBoolean.withDefault(false)
  )
  const [selected, setSelected] = useState<NodeKind>("licence")

  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    { label: "Issued Licences", href: BASE_ROUTE.issuedLicences },
    { label: id || "" },
  ])

  const issuedLicence = issuedLicences?.find((il) => il.id == id) as
    IssuedLicenceData | undefined

  return (
    <PageWrapper>
      {/* Add once in index.html:
          <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&display=swap" rel="stylesheet" /> */}
      <style>{`
        @keyframes lic-draw { to { stroke-dashoffset: 0 } }
        @keyframes lic-swap { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) {
          [style*="lic-draw"] { animation: none !important; stroke-dashoffset: 0 !important }
          [style*="lic-swap"] { animation: none !important }
        }
      `}</style>

      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title={issuedLicence?.name || "Issued Licences "}
          description={
            issuedLicence?.remark ||
            "View and manage all licence assigned to your clients."
          }
          icon={<HandDepositIcon />}
        />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm">
            <ArrowCounterClockwiseIcon />
          </Button>
          <IssuedLicenceForm
            open={showFormSheet}
            onOpenChange={setShowFormSheet}
          >
            <Button size="sm">
              <PencilSimpleIcon /> Edit
            </Button>
          </IssuedLicenceForm>
        </div>
      </div>

      {!issuedLicence ? (
        <NoData />
      ) : (
        <div className="mt-6 space-y-8">
          <section aria-label="Licence relationship">
            <div className="flex flex-col items-stretch lg:flex-row lg:items-center">
              <TreeNode
                kind="client"
                label="client"
                title={issuedLicence.client.name}
                meta={issuedLicence.client.industry ?? "Client"}
                logo={issuedLicence.client.logo}
                status={issuedLicence.client.status}
                icon={<BuildingsIcon size={20} />}
                selected={selected === "client"}
                onSelect={() => setSelected("client")}
              />
              <Connector note="purchased" delay={100} />
              <TreeNode
                kind="product"
                label="product"
                title={issuedLicence.product.name}
                meta={`Version ${issuedLicence.product.version ?? "—"}`}
                logo={issuedLicence.product.logo}
                status={issuedLicence.product.status}
                icon={<PackageIcon size={20} />}
                selected={selected === "product"}
                onSelect={() => setSelected("product")}
              />
              <Connector note="on the plan" delay={700} />
              <TreeNode
                kind="licence"
                label="licence"
                title={issuedLicence.licence.name}
                meta={`${fmtMoney(issuedLicence.licence.price)} / ${issuedLicence.licence.billingCycle?.toLowerCase() ?? "cycle"}`}
                logo={issuedLicence.licence.logo}
                status={issuedLicence.licence.status}
                icon={<SealCheckIcon size={20} />}
                selected={selected === "licence"}
                onSelect={() => setSelected("licence")}
              />
            </div>
          </section>

          <DetailPanel kind={selected} data={issuedLicence} />
          <Validity data={issuedLicence} />
        </div>
      )}
    </PageWrapper>
  )
}
