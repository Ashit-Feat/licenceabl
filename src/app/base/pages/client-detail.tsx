import { useAuth } from "@/app/auth/hook/use-auth"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { LICENSING_PERMISSION } from "@/lib/permissions"
import {
  PencilSimpleIcon,
  PlusIcon,
  StarIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import { useState } from "react"
import { useParams } from "react-router-dom"
import {
  AgreementReferenceDialog,
  CustomerContactDialog,
  CustomerStatusDialog,
  EditCustomerDialog,
} from "../components/form/customer-dialogs"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import {
  useCustomer,
  useCustomerAgreementReferences,
  useCustomerContacts,
  useCustomerLicenses,
  useSelectPrimaryContact,
  type CustomerStatusAction,
} from "../hook/use-customer"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"
import type { CustomerContactResponse } from "../types/customer-types"

type CustomerTab = "overview" | "contacts" | "agreements" | "licenses"

export function ClientDetailPage() {
  const { id = "" } = useParams<{ id: string }>()
  const { hasPermission } = useAuth()

  const canUpdate = hasPermission(LICENSING_PERMISSION.CUSTOMERS_UPDATE)
  const canManageStatus = hasPermission(
    LICENSING_PERMISSION.CUSTOMERS_MANAGE_STATUS
  )
  const canManageContacts = hasPermission(
    LICENSING_PERMISSION.CUSTOMERS_MANAGE_CONTACTS
  )
  const canManageAgreements = hasPermission(
    LICENSING_PERMISSION.CUSTOMERS_MANAGE_COMMERCIAL_METADATA
  )
  const canReadNotes = hasPermission(
    LICENSING_PERMISSION.CUSTOMERS_READ_RESTRICTED_NOTES
  )

  const customerQuery = useCustomer(id)
  const contactsQuery = useCustomerContacts(id, true)
  const agreementsQuery = useCustomerAgreementReferences(id)
  const licensesQuery = useCustomerLicenses(id)
  const primaryMutation = useSelectPrimaryContact(id)

  const customer = customerQuery.data

  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    { label: "Customers", href: BASE_ROUTE.client },
    { label: customer ? customer.display_name : "Customer Detail" },
  ])

  const [activeTab, setActiveTab] = useState<CustomerTab>("overview")
  const [editOpen, setEditOpen] = useState(false)
  const [statusAction, setStatusAction] = useState<CustomerStatusAction | null>(
    null
  )
  const [contactModal, setContactModal] = useState<{
    open: boolean
    contact: CustomerContactResponse | null
  }>({ open: false, contact: null })
  const [agreementOpen, setAgreementOpen] = useState(false)

  if (customerQuery.isLoading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center py-16">
          <Spinner className="size-6" />
        </div>
      </PageWrapper>
    )
  }

  if (customerQuery.error || !customer) {
    return (
      <PageWrapper>
        <FormErrorAlert
          error={customerQuery.error}
          message={customerQuery.error ? undefined : "Customer not found."}
        />
      </PageWrapper>
    )
  }

  const allowedStatusActions: CustomerStatusAction[] =
    customer.status === "draft"
      ? ["activate", "archive"]
      : customer.status === "active"
        ? ["deactivate"]
        : customer.status === "inactive"
          ? ["activate", "archive"]
          : ["restore"]

  return (
    <PageWrapper>
      <PageHeader
        title={customer.display_name}
        description={`${customer.customer_number} · ${customer.customer_type} · rev ${customer.revision}`}
        icon={<UsersIcon />}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{customer.status}</Badge>
          {canUpdate && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <PencilSimpleIcon className="size-4" /> Edit
            </Button>
          )}
          {canManageStatus &&
            allowedStatusActions.map((action) => (
              <Button
                key={action}
                type="button"
                variant={action === "archive" ? "destructive" : "default"}
                size="sm"
                className="capitalize"
                onClick={() => setStatusAction(action)}
              >
                {action}
              </Button>
            ))}
        </div>
      </PageHeader>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={activeTab === "overview" ? "default" : "outline"}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "contacts" ? "default" : "outline"}
          onClick={() => setActiveTab("contacts")}
        >
          Contacts ({contactsQuery.data?.length ?? 0})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "agreements" ? "default" : "outline"}
          onClick={() => setActiveTab("agreements")}
        >
          Agreements ({agreementsQuery.data?.length ?? 0})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "licenses" ? "default" : "outline"}
          onClick={() => setActiveTab("licenses")}
        >
          Licenses ({licensesQuery.data?.total ?? 0})
        </Button>
      </div>

      {activeTab === "overview" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h4 className="mb-3 text-sm font-semibold">Account Profile</h4>
            <dl className="grid grid-cols-2 gap-y-2 text-xs">
              <dt className="text-muted-foreground">Legal Name</dt>
              <dd>{customer.legal_name ?? "—"}</dd>
              <dt className="text-muted-foreground">Industry</dt>
              <dd>{customer.industry ?? "—"}</dd>
              <dt className="text-muted-foreground">Domain</dt>
              <dd>{customer.organization_domain ?? "—"}</dd>
              <dt className="text-muted-foreground">Country</dt>
              <dd>{customer.country_code ?? "—"}</dd>
              <dt className="text-muted-foreground">External CRM Ref</dt>
              <dd>{customer.external_crm_ref ?? "—"}</dd>
              <dt className="text-muted-foreground">Support Tier</dt>
              <dd>{customer.support_tier_ref ?? "—"}</dd>
            </dl>
          </div>

          <div className="rounded-lg border p-4">
            <h4 className="mb-3 text-sm font-semibold">Primary Contact</h4>
            {customer.primary_contact ? (
              <dl className="grid grid-cols-2 gap-y-2 text-xs">
                <dt className="text-muted-foreground">Name</dt>
                <dd>{customer.primary_contact.full_name}</dd>
                <dt className="text-muted-foreground">Email</dt>
                <dd>{customer.primary_contact.email}</dd>
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{customer.primary_contact.phone ?? "—"}</dd>
                <dt className="text-muted-foreground">Title</dt>
                <dd>{customer.primary_contact.job_title ?? "—"}</dd>
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground">
                No active primary contact selected. Required before activating
                this customer.
              </p>
            )}
          </div>

          {canReadNotes && (
            <div className="rounded-lg border p-4 md:col-span-2">
              <h4 className="mb-2 text-sm font-semibold">Restricted Notes</h4>
              <p className="whitespace-pre-wrap text-xs text-muted-foreground">
                {customer.notes ?? "No notes recorded."}
              </p>
            </div>
          )}
        </div>
      ) : activeTab === "contacts" ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <FormErrorAlert
              error={contactsQuery.error ?? primaryMutation.error}
            />
            {canManageContacts && (
              <Button
                type="button"
                size="sm"
                className="ml-auto"
                onClick={() => setContactModal({ open: true, contact: null })}
              >
                <PlusIcon className="size-4" /> Add Contact
              </Button>
            )}
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Status</TableHead>
                  {canManageContacts && (
                    <TableHead className="text-right">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {(contactsQuery.data ?? []).map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <div className="font-medium">
                        {contact.full_name}
                        {contact.is_primary && (
                          <Badge className="ml-2 text-xs">Primary</Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {contact.email}
                        {contact.phone ? ` · ${contact.phone}` : ""}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {contact.roles.map((r) => (
                          <Badge key={r} variant="outline" className="text-xs">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={contact.is_active ? "default" : "secondary"}
                      >
                        {contact.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    {canManageContacts && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {!contact.is_primary && contact.is_active && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              title="Set as primary contact"
                              disabled={primaryMutation.isPending}
                              onClick={() =>
                                primaryMutation.mutate({
                                  contact_id: contact.id,
                                  customer_revision: customer.revision,
                                })
                              }
                            >
                              <StarIcon className="size-4" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            title="Edit contact"
                            onClick={() =>
                              setContactModal({ open: true, contact })
                            }
                          >
                            <PencilSimpleIcon className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : activeTab === "agreements" ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <FormErrorAlert error={agreementsQuery.error} />
            {canManageAgreements && (
              <Button
                type="button"
                size="sm"
                className="ml-auto"
                onClick={() => setAgreementOpen(true)}
              >
                <PlusIcon className="size-4" /> Add Agreement Reference
              </Button>
            )}
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>External Reference</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Term Dates</TableHead>
                  <TableHead>Renewal</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(agreementsQuery.data ?? []).map((ref) => (
                  <TableRow key={ref.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {ref.external_reference}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{ref.agreement_category}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {ref.descriptive_start_date ?? "—"} &rarr;{" "}
                      {ref.descriptive_end_date ?? "—"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {ref.renewal_type ?? "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(ref.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <FormErrorAlert error={licensesQuery.error} />
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>License</TableHead>
                  <TableHead>Number</TableHead>
                  <TableHead>Deployment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Binding</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(licensesQuery.data?.items ?? []).map((lic) => (
                  <TableRow key={lic.id}>
                    <TableCell className="font-medium">{lic.name}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {lic.license_number}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{lic.deployment_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge>{lic.administrative_status}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {lic.deployment?.provisioning_status ?? "unprovisioned"}
                      {lic.deployment?.workspace_id
                        ? ` (${lic.deployment.workspace_id})`
                        : ""}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {editOpen && (
        <EditCustomerDialog
          key={`${customer.id}-${customer.revision}`}
          customer={customer}
          canEditNotes={canReadNotes}
          open={editOpen}
          onOpenChange={setEditOpen}
          onReloadRequested={() => void customerQuery.refetch()}
        />
      )}
      {statusAction && (
        <CustomerStatusDialog
          key={`${customer.id}-${statusAction}-${customer.revision}`}
          customer={customer}
          action={statusAction}
          open={Boolean(statusAction)}
          onOpenChange={(open) => {
            if (!open) {
              setStatusAction(null)
            }
          }}
        />
      )}
      {contactModal.open && (
        <CustomerContactDialog
          key={contactModal.contact?.id ?? "new-contact"}
          customerId={customer.id}
          contact={contactModal.contact}
          open={contactModal.open}
          onOpenChange={(open) => {
            if (!open) {
              setContactModal({ open: false, contact: null })
            }
          }}
        />
      )}
      {agreementOpen && (
        <AgreementReferenceDialog
          customerId={customer.id}
          open={agreementOpen}
          onOpenChange={setAgreementOpen}
        />
      )}
    </PageWrapper>
  )
}
