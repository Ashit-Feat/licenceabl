import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { apiRequest } from "@/lib/api-client"
import { applyFormApiErrors, LICENSING_ERROR_CODES } from "@/lib/api-error"
import { COUNTRY_OPTIONS } from "@/lib/countries"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { customerEndpoint } from "../../const/endpoint"
import {
  useCreateAgreementReference,
  useCreateCustomer,
  useCreateCustomerContact,
  useCustomerOptions,
  useTransitionCustomerStatus,
  useUpdateCustomer,
  useUpdateCustomerContact,
  type CustomerStatusAction,
} from "../../hook/use-customer"
import {
  CONTACT_ROLES,
  CUSTOMER_TYPES,
  DESCRIPTIVE_RENEWAL_TYPES,
  type BusinessAddress,
  type ContactRole,
  type CustomerContactResponse,
  type CustomerResponse,
  type CustomerType,
  type DescriptiveRenewalType,
} from "../../types/customer-types"

function optionalText(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function buildBusinessAddress(values: {
  address_line1: string
  address_line2: string
  address_city: string
  address_state: string
  address_postal_code: string
  address_country_code: string
}): BusinessAddress | null {
  const line1 = optionalText(values.address_line1)
  const line2 = optionalText(values.address_line2)
  const city = optionalText(values.address_city)
  const state_or_region = optionalText(values.address_state)
  const postal_code = optionalText(values.address_postal_code)
  const country_code = optionalText(values.address_country_code)
  if (
    !line1 &&
    !line2 &&
    !city &&
    !state_or_region &&
    !postal_code &&
    !country_code
  ) {
    return null
  }
  return {
    line1: line1 ?? "",
    line2,
    city: city ?? "",
    state_or_region,
    postal_code,
    country_code: country_code?.toUpperCase() ?? "",
  }
}

interface CreateCustomerFormValues {
  display_name: string
  legal_name: string
  customer_type: CustomerType
  industry: string
  organization_domain: string
  country_code: string
  address_line1: string
  address_line2: string
  address_city: string
  address_state: string
  address_postal_code: string
  address_country_code: string
  external_crm_ref: string
  support_tier_ref: string
  notes: string
  contact_full_name: string
  contact_email: string
  contact_phone: string
  contact_job_title: string
}

export function CreateCustomerDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: (customer: CustomerResponse) => void
}) {
  const createMutation = useCreateCustomer()
  const { data: customerOptions } = useCustomerOptions()
  const [includePrimaryContact, setIncludePrimaryContact] = useState(true)
  const [activateImmediately, setActivateImmediately] = useState(true)
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID()
  )

  const customerTypeItems =
    customerOptions?.customer_types ??
    CUSTOMER_TYPES.map((value) => ({
      value,
      label: value.replace(/_/g, " "),
    }))
  const industryItems = customerOptions?.industries ?? []

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateCustomerFormValues>({
    defaultValues: {
      display_name: "",
      legal_name: "",
      customer_type: "enterprise",
      industry: "",
      organization_domain: "",
      country_code: "",
      address_line1: "",
      address_line2: "",
      address_city: "",
      address_state: "",
      address_postal_code: "",
      address_country_code: "",
      external_crm_ref: "",
      support_tier_ref: "",
      notes: "",
      contact_full_name: "",
      contact_email: "",
      contact_phone: "",
      contact_job_title: "",
    },
  })

  const onSubmit = (values: CreateCustomerFormValues) => {
    createMutation.mutate(
      {
        idempotencyKey,
        body: {
          display_name: values.display_name.trim(),
          legal_name: optionalText(values.legal_name),
          customer_type: values.customer_type,
          industry: optionalText(values.industry),
          organization_domain: optionalText(values.organization_domain),
          country_code: optionalText(values.country_code)?.toUpperCase() ?? null,
          business_address: buildBusinessAddress(values),
          external_crm_ref: optionalText(values.external_crm_ref),
          support_tier_ref: optionalText(values.support_tier_ref),
          notes: optionalText(values.notes),
          primary_contact: includePrimaryContact
            ? {
                full_name: values.contact_full_name.trim(),
                email: values.contact_email.trim(),
                phone: optionalText(values.contact_phone),
                job_title: optionalText(values.contact_job_title),
                roles: ["primary"],
                is_primary: true,
              }
            : null,
        },
      },
      {
        onSuccess: async (created) => {
          setIdempotencyKey(crypto.randomUUID())
          let finalCustomer = created
          if (
            activateImmediately &&
            Boolean(values.legal_name.trim()) &&
            includePrimaryContact
          ) {
            try {
              finalCustomer = await apiRequest<CustomerResponse>({
                endpoint: customerEndpoint.activate(created.id),
                method: "POST",
                body: { revision: created.revision },
              })
            } catch {
              // Keep created draft customer if activation fails
            }
          }
          onOpenChange(false)
          onCreated?.(finalCustomer)
        },
        onError: (err) =>
          applyFormApiErrors(err, setError, undefined, {
            "primary_contact.full_name": "contact_full_name",
            "primary_contact.email": "contact_email",
            "primary_contact.phone": "contact_phone",
            "primary_contact.job_title": "contact_job_title",
          }),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Commercial Customer</DialogTitle>
          <DialogDescription>
            Creates a draft customer account. Legal name and an active primary
            contact are required before activation.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormErrorAlert error={createMutation.error} />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="cust-display-name">
                  Display Name *
                </FieldLabel>
                <Input
                  id="cust-display-name"
                  placeholder="Acme Corporation"
                  {...register("display_name", {
                    required: "Display name is required",
                  })}
                />
                <FieldError errors={[errors.display_name]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-legal-name">Legal Name</FieldLabel>
                <Input
                  id="cust-legal-name"
                  placeholder="Acme Corporation Inc."
                  {...register("legal_name")}
                />
                <FieldError errors={[errors.legal_name]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-type">Customer Type</FieldLabel>
                <Controller
                  control={control}
                  name="customer_type"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="cust-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {customerTypeItems.map((type) => (
                          <SelectItem
                            key={type.value}
                            value={type.value}
                            className="capitalize"
                          >
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-industry">Industry</FieldLabel>
                <Controller
                  control={control}
                  name="industry"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="cust-industry">
                        <SelectValue placeholder="Select industry..." />
                      </SelectTrigger>
                      <SelectContent>
                        {industryItems.map((ind) => (
                          <SelectItem key={ind} value={ind}>
                            {ind}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-domain">
                  Organization Domain
                </FieldLabel>
                <Input
                  id="cust-domain"
                  placeholder="acme.com"
                  {...register("organization_domain")}
                />
                <FieldError errors={[errors.organization_domain]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-country">Country (ISO-2)</FieldLabel>
                <Controller
                  control={control}
                  name="country_code"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="cust-country">
                        <SelectValue placeholder="Select country..." />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRY_OPTIONS.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.name} ({c.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.country_code]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-crm">External CRM Ref</FieldLabel>
                <Input
                  id="cust-crm"
                  placeholder="CRM-12345"
                  {...register("external_crm_ref")}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cust-support">Support Tier Ref</FieldLabel>
                <Input
                  id="cust-support"
                  placeholder="Enterprise"
                  {...register("support_tier_ref")}
                />
              </Field>
            </div>

            <div className="space-y-3 rounded-lg border p-3">
              <p className="text-sm font-medium">
                Business Address (Optional)
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="cust-addr-1">Address Line 1</FieldLabel>
                  <Input
                    id="cust-addr-1"
                    placeholder="123 Main St"
                    {...register("address_line1")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cust-addr-2">Address Line 2</FieldLabel>
                  <Input
                    id="cust-addr-2"
                    placeholder="Suite 400"
                    {...register("address_line2")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cust-addr-city">City</FieldLabel>
                  <Input
                    id="cust-addr-city"
                    placeholder="San Francisco"
                    {...register("address_city")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cust-addr-state">
                    State / Region
                  </FieldLabel>
                  <Input
                    id="cust-addr-state"
                    placeholder="CA"
                    {...register("address_state")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cust-addr-zip">Postal Code</FieldLabel>
                  <Input
                    id="cust-addr-zip"
                    placeholder="94105"
                    {...register("address_postal_code")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cust-addr-country">
                    Address Country
                  </FieldLabel>
                  <Controller
                    control={control}
                    name="address_country_code"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id="cust-addr-country">
                          <SelectValue placeholder="Select country..." />
                        </SelectTrigger>
                        <SelectContent>
                          {COUNTRY_OPTIONS.map((c) => (
                            <SelectItem key={c.code} value={c.code}>
                              {c.name} ({c.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>
            </div>

            <Field>
              <FieldLabel htmlFor="cust-notes">Internal Notes</FieldLabel>
              <Textarea
                id="cust-notes"
                rows={2}
                placeholder="Optional commercial notes..."
                {...register("notes")}
              />
            </Field>

            <div className="space-y-3 rounded-lg border p-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <Checkbox
                    checked={includePrimaryContact}
                    onCheckedChange={(checked) =>
                      setIncludePrimaryContact(Boolean(checked))
                    }
                  />
                  <span>Include Primary Contact now</span>
                </label>

                {includePrimaryContact && (
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                    <Checkbox
                      checked={activateImmediately}
                      onCheckedChange={(checked) =>
                        setActivateImmediately(Boolean(checked))
                      }
                    />
                    <span>Activate immediately (if Legal Name filled)</span>
                  </label>
                )}
              </div>

              {includePrimaryContact && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="cust-contact-name">
                      Full Name *
                    </FieldLabel>
                    <Input
                      id="cust-contact-name"
                      placeholder="Jane Smith"
                      {...register("contact_full_name", {
                        required: includePrimaryContact
                          ? "Contact name is required"
                          : false,
                      })}
                    />
                    <FieldError errors={[errors.contact_full_name]} />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="cust-contact-email">Email *</FieldLabel>
                    <Input
                      id="cust-contact-email"
                      type="email"
                      placeholder="jane@acme.com"
                      {...register("contact_email", {
                        required: includePrimaryContact
                          ? "Contact email is required"
                          : false,
                      })}
                    />
                    <FieldError errors={[errors.contact_email]} />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="cust-contact-phone">Phone</FieldLabel>
                    <Input
                      id="cust-contact-phone"
                      placeholder="+1 555-0100"
                      {...register("contact_phone")}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="cust-contact-title">
                      Job Title
                    </FieldLabel>
                    <Input
                      id="cust-contact-title"
                      placeholder="VP Engineering"
                      {...register("contact_job_title")}
                    />
                  </Field>
                </div>
              )}
            </div>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending && <Spinner />}
              Create Customer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface EditCustomerFormValues {
  display_name: string
  legal_name: string
  customer_type: CustomerType
  industry: string
  organization_domain: string
  country_code: string
  address_line1: string
  address_line2: string
  address_city: string
  address_state: string
  address_postal_code: string
  address_country_code: string
  external_crm_ref: string
  support_tier_ref: string
  notes: string
}

export function EditCustomerDialog({
  customer,
  canEditNotes,
  open,
  onOpenChange,
  onReloadRequested,
}: {
  customer: CustomerResponse
  canEditNotes: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onReloadRequested?: () => void
}) {
  const updateMutation = useUpdateCustomer(customer.id)
  const { data: customerOptions } = useCustomerOptions()
  const customerTypeItems =
    customerOptions?.customer_types ??
    CUSTOMER_TYPES.map((value) => ({
      value,
      label: value.replace(/_/g, " "),
    }))
  const industryItems = customerOptions?.industries ?? []

  const addr = (customer.business_address ?? {}) as Partial<BusinessAddress>

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EditCustomerFormValues>({
    defaultValues: {
      display_name: customer.display_name,
      legal_name: customer.legal_name ?? "",
      customer_type: (CUSTOMER_TYPES.includes(
        customer.customer_type as CustomerType
      )
        ? customer.customer_type
        : "enterprise") as CustomerType,
      industry: customer.industry ?? "",
      organization_domain: customer.organization_domain ?? "",
      country_code: customer.country_code ?? "",
      address_line1: addr.line1 ?? "",
      address_line2: addr.line2 ?? "",
      address_city: addr.city ?? "",
      address_state: addr.state_or_region ?? "",
      address_postal_code: addr.postal_code ?? "",
      address_country_code: addr.country_code ?? "",
      external_crm_ref: customer.external_crm_ref ?? "",
      support_tier_ref: customer.support_tier_ref ?? "",
      notes: customer.notes ?? "",
    },
  })

  const onSubmit = (values: EditCustomerFormValues) => {
    updateMutation.mutate(
      {
        revision: customer.revision,
        display_name: values.display_name.trim(),
        legal_name: optionalText(values.legal_name),
        customer_type: values.customer_type,
        industry: optionalText(values.industry),
        organization_domain: optionalText(values.organization_domain),
        country_code: optionalText(values.country_code)?.toUpperCase() ?? null,
        business_address: buildBusinessAddress(values),
        external_crm_ref: optionalText(values.external_crm_ref),
        support_tier_ref: optionalText(values.support_tier_ref),
        ...(canEditNotes ? { notes: optionalText(values.notes) } : {}),
      },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => applyFormApiErrors(err, setError),
      }
    )
  }

  const isRevisionConflict =
    updateMutation.error?.code === LICENSING_ERROR_CODES.REVISION_CONFLICT

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Customer ({customer.customer_number})</DialogTitle>
          <DialogDescription>
            Revision {customer.revision} &middot; Optimistic concurrency
            protected.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormErrorAlert error={updateMutation.error} />

            {isRevisionConflict && onReloadRequested && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onReloadRequested()
                  onOpenChange(false)
                }}
              >
                Reload Latest Customer Data
              </Button>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="edit-cust-display">
                  Display Name *
                </FieldLabel>
                <Input
                  id="edit-cust-display"
                  {...register("display_name", {
                    required: "Display name is required",
                  })}
                />
                <FieldError errors={[errors.display_name]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-legal">Legal Name</FieldLabel>
                <Input id="edit-cust-legal" {...register("legal_name")} />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-type">Customer Type</FieldLabel>
                <Controller
                  control={control}
                  name="customer_type"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="edit-cust-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {customerTypeItems.map((type) => (
                          <SelectItem
                            key={type.value}
                            value={type.value}
                            className="capitalize"
                          >
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-industry">Industry</FieldLabel>
                <Controller
                  control={control}
                  name="industry"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="edit-cust-industry">
                        <SelectValue placeholder="Select industry..." />
                      </SelectTrigger>
                      <SelectContent>
                        {industryItems.map((ind) => (
                          <SelectItem key={ind} value={ind}>
                            {ind}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-domain">
                  Organization Domain
                </FieldLabel>
                <Input
                  id="edit-cust-domain"
                  {...register("organization_domain")}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-country">
                  Country (ISO-2)
                </FieldLabel>
                <Controller
                  control={control}
                  name="country_code"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="edit-cust-country">
                        <SelectValue placeholder="Select country..." />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRY_OPTIONS.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.name} ({c.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-crm">
                  External CRM Ref
                </FieldLabel>
                <Input id="edit-cust-crm" {...register("external_crm_ref")} />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-cust-support">
                  Support Tier Ref
                </FieldLabel>
                <Input
                  id="edit-cust-support"
                  {...register("support_tier_ref")}
                />
              </Field>
            </div>

            <div className="space-y-3 rounded-lg border p-3">
              <p className="text-sm font-medium">
                Business Address (Optional)
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="edit-addr-1">Address Line 1</FieldLabel>
                  <Input id="edit-addr-1" {...register("address_line1")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-addr-2">Address Line 2</FieldLabel>
                  <Input id="edit-addr-2" {...register("address_line2")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-addr-city">City</FieldLabel>
                  <Input id="edit-addr-city" {...register("address_city")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-addr-state">
                    State / Region
                  </FieldLabel>
                  <Input id="edit-addr-state" {...register("address_state")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-addr-zip">Postal Code</FieldLabel>
                  <Input
                    id="edit-addr-zip"
                    {...register("address_postal_code")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-addr-country">
                    Address Country
                  </FieldLabel>
                  <Controller
                    control={control}
                    name="address_country_code"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id="edit-addr-country">
                          <SelectValue placeholder="Select country..." />
                        </SelectTrigger>
                        <SelectContent>
                          {COUNTRY_OPTIONS.map((c) => (
                            <SelectItem key={c.code} value={c.code}>
                              {c.name} ({c.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>
            </div>

            {canEditNotes && (
              <Field>
                <FieldLabel htmlFor="edit-cust-notes">
                  Restricted Notes
                </FieldLabel>
                <Textarea id="edit-cust-notes" rows={3} {...register("notes")} />
              </Field>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updateMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Spinner />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function CustomerStatusDialog({
  customer,
  action,
  open,
  onOpenChange,
}: {
  customer: CustomerResponse
  action: CustomerStatusAction
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const transitionMutation = useTransitionCustomerStatus(customer.id)
  const reasonRequired = action !== "activate"

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ reason: string }>({
    defaultValues: { reason: "" },
  })

  const onSubmit = (values: { reason: string }) => {
    const trimmed = values.reason.trim()
    transitionMutation.mutate(
      {
        action,
        body:
          action === "activate"
            ? { revision: customer.revision, reason: trimmed || null }
            : { revision: customer.revision, reason: trimmed },
      },
      {
        onSuccess: () => onOpenChange(false),
      }
    )
  }

  const missingReqs = Array.isArray(
    transitionMutation.error?.details?.missing_requirements
  )
    ? (transitionMutation.error?.details?.missing_requirements as string[])
    : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="capitalize">{action} Customer</DialogTitle>
          <DialogDescription>
            {customer.display_name} ({customer.customer_number}) &middot;
            Current status: {customer.status}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormErrorAlert error={transitionMutation.error} />

          {missingReqs.length > 0 && (
            <div className="rounded-md border bg-muted/60 px-3 py-2 text-xs">
              Missing onboarding requirements:{" "}
              <span className="font-mono">{missingReqs.join(", ")}</span>
            </div>
          )}

          <Field>
            <FieldLabel htmlFor="status-reason">
              Reason {reasonRequired ? "*" : "(Optional)"}
            </FieldLabel>
            <Textarea
              id="status-reason"
              rows={3}
              placeholder="Provide an audit reason..."
              {...register("reason", {
                required: reasonRequired
                  ? "Reason is required (min 3 characters)"
                  : false,
                minLength: reasonRequired
                  ? {
                      value: 3,
                      message: "Reason must be at least 3 characters",
                    }
                  : undefined,
              })}
            />
            <FieldError errors={[errors.reason]} />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={transitionMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={action === "archive" ? "destructive" : "default"}
              disabled={transitionMutation.isPending}
            >
              {transitionMutation.isPending && <Spinner />}
              Confirm {action}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface ContactFormValues {
  full_name: string
  email: string
  phone: string
  job_title: string
  department: string
  is_primary: boolean
  is_active: boolean
}

export function CustomerContactDialog({
  customerId,
  contact,
  open,
  onOpenChange,
}: {
  customerId: string
  contact?: CustomerContactResponse | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const isEdit = Boolean(contact)
  const createMutation = useCreateCustomerContact(customerId)
  const updateMutation = useUpdateCustomerContact(customerId)
  const activeMutation = isEdit ? updateMutation : createMutation

  const [roles, setRoles] = useState<ContactRole[]>(
    contact?.roles?.length
      ? (contact.roles as ContactRole[])
      : ["technical"]
  )

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: {
      full_name: contact?.full_name ?? "",
      email: contact?.email ?? "",
      phone: contact?.phone ?? "",
      job_title: contact?.job_title ?? "",
      department: contact?.department ?? "",
      is_primary: contact?.is_primary ?? false,
      is_active: contact?.is_active ?? true,
    },
  })

  const toggleRole = (role: ContactRole) => {
    setRoles((prev) => {
      if (prev.includes(role)) {
        return prev.length > 1 ? prev.filter((r) => r !== role) : prev
      }
      return [...prev, role]
    })
  }

  const onSubmit = (values: ContactFormValues) => {
    if (contact) {
      updateMutation.mutate(
        {
          contactId: contact.id,
          body: {
            revision: contact.revision,
            full_name: values.full_name.trim(),
            email: values.email.trim(),
            phone: optionalText(values.phone),
            job_title: optionalText(values.job_title),
            department: optionalText(values.department),
            roles,
            is_active: values.is_active,
          },
        },
        {
          onSuccess: () => onOpenChange(false),
          onError: (err) => applyFormApiErrors(err, setError),
        }
      )
      return
    }

    createMutation.mutate(
      {
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: optionalText(values.phone),
        job_title: optionalText(values.job_title),
        department: optionalText(values.department),
        roles,
        is_primary: values.is_primary,
      },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => applyFormApiErrors(err, setError),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Contact" : "Add Contact"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Revision ${contact?.revision}`
              : "Add an authorized contact to this commercial customer."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormErrorAlert error={activeMutation.error} />

            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="contact-name">Full Name *</FieldLabel>
                <Input
                  id="contact-name"
                  {...register("full_name", {
                    required: "Full name is required",
                  })}
                />
                <FieldError errors={[errors.full_name]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="contact-email">Email *</FieldLabel>
                <Input
                  id="contact-email"
                  type="email"
                  {...register("email", { required: "Email is required" })}
                />
                <FieldError errors={[errors.email]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="contact-phone">Phone</FieldLabel>
                <Input id="contact-phone" {...register("phone")} />
              </Field>

              <Field>
                <FieldLabel htmlFor="contact-title">Job Title</FieldLabel>
                <Input id="contact-title" {...register("job_title")} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="contact-dept">Department</FieldLabel>
              <Input id="contact-dept" {...register("department")} />
            </Field>

            <Field>
              <FieldLabel>Roles</FieldLabel>
              <div className="grid grid-cols-2 gap-1.5 rounded-md border p-3 sm:grid-cols-3">
                {CONTACT_ROLES.map((role) => (
                  <label
                    key={role}
                    className="flex cursor-pointer items-center gap-2 text-xs"
                  >
                    <Checkbox
                      checked={roles.includes(role)}
                      onCheckedChange={() => toggleRole(role)}
                    />
                    <span>{role}</span>
                  </label>
                ))}
              </div>
              <FieldDescription className="text-xs">
                At least one contact role is required.
              </FieldDescription>
            </Field>

            {!isEdit ? (
              <Controller
                control={control}
                name="is_primary"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(v) => field.onChange(Boolean(v))}
                    />
                    <span>Set as primary contact</span>
                  </label>
                )}
              />
            ) : (
              <Controller
                control={control}
                name="is_active"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(v) => field.onChange(Boolean(v))}
                    />
                    <span>Contact active</span>
                  </label>
                )}
              />
            )}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={activeMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={activeMutation.isPending}>
              {activeMutation.isPending && <Spinner />}
              {isEdit ? "Save Contact" : "Add Contact"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface AgreementFormValues {
  external_reference: string
  agreement_category: string
  descriptive_start_date: string
  descriptive_end_date: string
  renewal_type: "" | DescriptiveRenewalType
  support_agreement_ref: string
  document_reference: string
  notes: string
}

export function AgreementReferenceDialog({
  customerId,
  open,
  onOpenChange,
}: {
  customerId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createMutation = useCreateAgreementReference(customerId)

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AgreementFormValues>({
    defaultValues: {
      external_reference: "",
      agreement_category: "MSA",
      descriptive_start_date: "",
      descriptive_end_date: "",
      renewal_type: "",
      support_agreement_ref: "",
      document_reference: "",
      notes: "",
    },
  })

  const onSubmit = (values: AgreementFormValues) => {
    createMutation.mutate(
      {
        external_reference: values.external_reference.trim(),
        agreement_category: values.agreement_category.trim(),
        descriptive_start_date: optionalText(values.descriptive_start_date),
        descriptive_end_date: optionalText(values.descriptive_end_date),
        renewal_type: values.renewal_type ? values.renewal_type : null,
        support_agreement_ref: optionalText(values.support_agreement_ref),
        document_reference: optionalText(values.document_reference),
        notes: optionalText(values.notes),
      },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => applyFormApiErrors(err, setError),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Agreement Reference</DialogTitle>
          <DialogDescription>
            Non-authorizing descriptive reference to an external commercial
            contract (e.g. MSA or Order Form).
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormErrorAlert error={createMutation.error} />

            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="ag-ext-ref">
                  External Reference *
                </FieldLabel>
                <Input
                  id="ag-ext-ref"
                  placeholder="MSA-2026-001"
                  {...register("external_reference", {
                    required: "External reference is required",
                  })}
                />
                <FieldError errors={[errors.external_reference]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="ag-cat">Category *</FieldLabel>
                <Input
                  id="ag-cat"
                  placeholder="MSA"
                  {...register("agreement_category", {
                    required: "Category is required",
                  })}
                />
                <FieldError errors={[errors.agreement_category]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="ag-start">Start Date</FieldLabel>
                <Input
                  id="ag-start"
                  type="date"
                  {...register("descriptive_start_date")}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="ag-end">End Date</FieldLabel>
                <Input
                  id="ag-end"
                  type="date"
                  {...register("descriptive_end_date")}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="ag-renewal">Renewal Type</FieldLabel>
                <Controller
                  control={control}
                  name="renewal_type"
                  render={({ field }) => (
                    <Select
                      value={field.value || "none_selected"}
                      onValueChange={(v) =>
                        field.onChange(
                          v === "none_selected"
                            ? ""
                            : (v as DescriptiveRenewalType)
                        )
                      }
                    >
                      <SelectTrigger id="ag-renewal">
                        <SelectValue placeholder="Not specified" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none_selected">
                          Not specified
                        </SelectItem>
                        {DESCRIPTIVE_RENEWAL_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="ag-support">Support Ref</FieldLabel>
                <Input id="ag-support" {...register("support_agreement_ref")} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="ag-doc">Document Reference / URL</FieldLabel>
              <Input
                id="ag-doc"
                placeholder="https://..."
                {...register("document_reference")}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="ag-notes">Notes</FieldLabel>
              <Textarea id="ag-notes" rows={2} {...register("notes")} />
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending && <Spinner />}
              Add Reference
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
