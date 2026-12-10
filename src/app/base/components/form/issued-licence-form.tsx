import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { ReactNode } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import type {
  IssuedLicenceFormTypes,
  IssuedLicenceTypes,
} from "../../types/issued-licence-types"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { SearchSelectIteamType } from "../../types/comman"
import { SearchSelect } from "../shared/search-select"
import { Textarea } from "@/components/ui/textarea"
import { clients, products, licences } from "@/temp/data"

const CLIENT_OPTIONS: SearchSelectIteamType<string>[] = clients.map((c) => ({
  value: c.id,
  lable: c.name,
  description: c.industry,
  logo: typeof c.logo == "string" ? c.logo : "",
}))

const PRODUCT_OPTIONS: SearchSelectIteamType<string>[] = products.map((p) => ({
  value: p.id,
  lable: p.name,
  description: `v${p.version.replace("v", "")}`,
  logo: typeof p.logo == "string" ? p.logo : "",
}))

const LICENCE_OPTIONS: SearchSelectIteamType<string>[] = licences.map((l) => ({
  value: l.id,
  lable: l.name,
  description: `${l.billingCycle} - $${l.price}`,
  logo: typeof l.logo == "string" ? l.logo : "",
}))

const STATUS_OPTIONS: SearchSelectIteamType<IssuedLicenceTypes["status"]>[] = [
  {
    value: "Active",
    lable: "Active",
    description: "Licence is currently active.",
  },
  {
    value: "Expired",
    lable: "Expired",
    description: "Licence has expired.",
  },
  {
    value: "Revoked",
    lable: "Revoked",
    description: "Licence has been revoked.",
  },
]

export function IssuedLicenceForm({
  children,
  open,
  onOpenChange,
  issuedLicence,
}: {
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  issuedLicence?: IssuedLicenceTypes
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue,
  } = useForm<IssuedLicenceFormTypes>({
    defaultValues: {
      name: issuedLicence?.name || "",
      remark: issuedLicence?.remark || "",
      clientId: issuedLicence?.client?.id || "",
      productId: issuedLicence?.product?.id || "",
      licenceId: issuedLicence?.licence?.id || "",
      issuedAt:
        issuedLicence?.issuedAt || new Date().toISOString().split("T")[0],
      expiresAt: issuedLicence?.expiresAt || "",
      status: issuedLicence?.status || "Active",
    },
  })

  const watchLicenceId = useWatch({ control, name: "licenceId" })
  const watchIssuedAt = useWatch({ control, name: "issuedAt" })

  function handleDateAutoFill() {
    if (!watchLicenceId || !watchIssuedAt) return
    const selectedLicence = licences.find((l) => l.id === watchLicenceId)
    if (!selectedLicence) return
    const issueDate = new Date(watchIssuedAt)
    if (isNaN(issueDate.getTime())) return
    if (selectedLicence.billingCycle === "Monthly") {
      issueDate.setMonth(issueDate.getMonth() + 1)
    } else if (selectedLicence.billingCycle === "Yearly") {
      issueDate.setFullYear(issueDate.getFullYear() + 1)
    }
    setValue("expiresAt", issueDate.toISOString().split("T")[0], {
      shouldValidate: true,
    })
  }

  function submit(body: IssuedLicenceFormTypes) {
    const formData = new FormData()
    formData.append("name", body.name)
    if (body.remark) formData.append("remark", body.remark)
    formData.append("clientId", body.clientId)
    formData.append("productId", body.productId)
    formData.append("licenceId", body.licenceId)
    formData.append("issuedAt", body.issuedAt)
    formData.append("expiresAt", body.expiresAt)
    formData.append("status", body.status)

    console.log("FormData Entries:", Object.fromEntries(formData.entries()))
  }

  const resetValues = {
    name: issuedLicence?.name || "",
    remark: issuedLicence?.remark || "",
    clientId: issuedLicence?.client?.id || "",
    productId: issuedLicence?.product?.id || "",
    licenceId: issuedLicence?.licence?.id || "",
    issuedAt: issuedLicence?.issuedAt || new Date().toISOString().split("T")[0],
    expiresAt: issuedLicence?.expiresAt || "",
    status: issuedLicence?.status || ("Active" as const),
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open)
        if (open) {
          reset(resetValues)
        }
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            {issuedLicence ? "Edit Issued Licence" : "Issue Licence"}
          </SheetTitle>
          <SheetDescription>
            {issuedLicence
              ? "Update the issued licence details below."
              : "Fill in the details to issue a new licence."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(submit)}
          className="overflow-y-auto px-4 pb-6"
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                autoFocus
                className="h-10"
                id="name"
                placeholder="licence name . . ."
                {...register("name", {
                  required: "Name is required.",
                })}
              />
              <FieldDescription>
                Reference name for this issued licence.
              </FieldDescription>
              {errors?.name && errors.name.message && (
                <FieldError errors={[errors.name]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="clientId">Client</FieldLabel>
              <Controller
                control={control}
                name="clientId"
                rules={{ required: "Client is required." }}
                render={({ field }) => (
                  <SearchSelect
                    className="h-10 w-full"
                    items={CLIENT_OPTIONS}
                    value={
                      CLIENT_OPTIONS.find((o) => o.value === field.value) ??
                      null
                    }
                    onChange={(item: SearchSelectIteamType | null) =>
                      field.onChange(item?.value ?? "")
                    }
                  />
                )}
              />
              <FieldDescription>
                Select the client this licence is for.
              </FieldDescription>
              {errors?.clientId && errors.clientId.message && (
                <FieldError errors={[errors.clientId]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="productId">Product</FieldLabel>
              <Controller
                control={control}
                name="productId"
                rules={{ required: "Product is required." }}
                render={({ field }) => (
                  <SearchSelect
                    className="h-10 w-full"
                    items={PRODUCT_OPTIONS}
                    value={
                      PRODUCT_OPTIONS.find((o) => o.value === field.value) ??
                      null
                    }
                    onChange={(item: SearchSelectIteamType | null) =>
                      field.onChange(item?.value ?? "")
                    }
                  />
                )}
              />
              <FieldDescription>
                Select the product being licensed.
              </FieldDescription>
              {errors?.productId && errors.productId.message && (
                <FieldError errors={[errors.productId]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="licenceId">Licence Plan</FieldLabel>
              <Controller
                control={control}
                name="licenceId"
                rules={{ required: "Licence plan is required." }}
                render={({ field }) => (
                  <SearchSelect
                    className="h-10 w-full"
                    items={LICENCE_OPTIONS}
                    value={
                      LICENCE_OPTIONS.find((o) => o.value === field.value) ??
                      null
                    }
                    onChange={(item: SearchSelectIteamType | null) => {
                      field.onChange(item?.value ?? "")
                      // Auto-fill expiry when licence changes
                      setTimeout(handleDateAutoFill, 0)
                    }}
                  />
                )}
              />
              <FieldDescription>Select the licence tier.</FieldDescription>
              {errors?.licenceId && errors.licenceId.message && (
                <FieldError errors={[errors.licenceId]} />
              )}
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="issuedAt">Issued At</FieldLabel>
                <Input
                  className="h-10"
                  id="issuedAt"
                  type="date"
                  {...register("issuedAt", {
                    required: "Issue date is required.",
                    onChange: () => setTimeout(handleDateAutoFill, 0),
                  })}
                />
                <FieldDescription>Date of issue.</FieldDescription>
                {errors?.issuedAt && errors.issuedAt.message && (
                  <FieldError errors={[errors.issuedAt]} />
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="expiresAt">Expires At</FieldLabel>
                <Input
                  className="h-10"
                  id="expiresAt"
                  type="date"
                  {...register("expiresAt", {
                    required: "Expiry date is required.",
                  })}
                />
                <FieldDescription>Date of expiry.</FieldDescription>
                {errors?.expiresAt && errors.expiresAt.message && (
                  <FieldError errors={[errors.expiresAt]} />
                )}
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="status">Status</FieldLabel>
              <Controller
                control={control}
                name="status"
                rules={{ required: "Status is required." }}
                render={({ field }) => (
                  <SearchSelect
                    className="h-10 w-full"
                    items={STATUS_OPTIONS}
                    value={
                      STATUS_OPTIONS.find((o) => o.value === field.value) ??
                      null
                    }
                    onChange={(item: SearchSelectIteamType | null) =>
                      field.onChange(item?.value ?? "")
                    }
                  />
                )}
              />
              <FieldDescription>
                Current issued licence status.
              </FieldDescription>
              {errors?.status && errors.status.message && (
                <FieldError errors={[errors.status]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="remark">Remark (Optional)</FieldLabel>
              <Textarea
                id="remark"
                placeholder="Add any additional notes here . . ."
                {...register("remark")}
              />
              <FieldDescription>Optional remarks or notes.</FieldDescription>
              {errors?.remark && errors.remark.message && (
                <FieldError errors={[errors.remark]} />
              )}
            </Field>
          </FieldGroup>

          <div className="mt-6 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {issuedLicence ? "Save changes" : "Issue Licence"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
