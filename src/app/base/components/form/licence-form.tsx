import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useState, type ReactNode } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import type { LicenceFormTypes, LicenceTypes } from "../../types/licence-types"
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
import { ImageUpload } from "../shared/image-upload"
import { Textarea } from "@/components/ui/textarea"
import { XIcon } from "@phosphor-icons/react"

const BILLING_CYCLE_OPTIONS: SearchSelectIteamType<
  LicenceTypes["billingCycle"]
>[] = [
  {
    value: "Monthly",
    lable: "Monthly",
    description: "Billed every month.",
  },
  {
    value: "Yearly",
    lable: "Yearly",
    description: "Billed once a year.",
  },
]

const STATUS_OPTIONS: SearchSelectIteamType<LicenceTypes["status"]>[] = [
  {
    value: "Active",
    lable: "Active",
    description: "Licence is active.",
  },
  {
    value: "Inactive",
    lable: "Inactive",
    description: "Licence is inactive.",
  },
]

export function LicenceForm({
  children,
  open,
  onOpenChange,
  licence,
}: {
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  licence?: LicenceTypes
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue,
  } = useForm<LicenceFormTypes>({
    defaultValues: {
      name: licence?.name || "",
      logo: licence?.logo || "",
      description: licence?.description || "",
      price: licence?.price ?? 0,
      billingCycle: licence?.billingCycle || "Monthly",
      status: licence?.status || "Active",
      features: licence?.features || [],
    },
  })

  const features = useWatch({ control, name: "features" }) ?? []
  const [featureInput, setFeatureInput] = useState("")

  function addFeature() {
    const trimmed = featureInput.trim()
    if (trimmed && !features.includes(trimmed)) {
      setValue("features", [...features, trimmed], { shouldValidate: true })
      setFeatureInput("")
    }
  }

  function removeFeature(index: number) {
    setValue(
      "features",
      features.filter((_, i) => i !== index),
      { shouldValidate: true }
    )
  }

  function submit(body: LicenceFormTypes) {
    const formData = new FormData()
    formData.append("name", body.name)
    formData.append("description", body.description)
    formData.append("price", String(body.price))
    formData.append("billingCycle", body.billingCycle)
    formData.append("status", body.status)
    body.features.forEach((feature) => formData.append("features[]", feature))
    if (body.logo instanceof File) {
      formData.append("logo", body.logo)
    }
    console.log("FormData Entries:", Object.fromEntries(formData.entries()))
  }

  const resetValues = {
    name: licence?.name || "",
    logo: licence?.logo || "",
    description: licence?.description || "",
    price: licence?.price ?? 0,
    billingCycle: licence?.billingCycle || ("Monthly" as const),
    status: licence?.status || ("Active" as const),
    features: licence?.features || [],
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open)
        if (open) {
          reset(resetValues)
          setFeatureInput("")
        }
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{licence ? "Edit Licence" : "Create Licence"}</SheetTitle>
          <SheetDescription>
            {licence
              ? "Update the licence details below."
              : "Fill in the details to add a new licence."}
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
              <FieldDescription>Licence or plan name.</FieldDescription>
              {errors?.name && errors.name.message && (
                <FieldError errors={[errors.name]} />
              )}
            </Field>

            <Field>
              <Controller
                control={control}
                name="logo"
                rules={{ required: "Logo is required." }}
                render={({ field: { onChange, value, ...field } }) => (
                  <ImageUpload
                    id="logo"
                    label="Logo"
                    file={value}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        onChange(file)
                      }
                    }}
                    {...field}
                  />
                )}
              />
              <FieldDescription>
                Upload a logo for the licence.
              </FieldDescription>
              {errors?.logo && errors.logo.message && (
                <FieldError errors={[errors.logo]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                placeholder="Describe the licence . . ."
                {...register("description", {
                  required: "Description is required.",
                })}
              />
              <FieldDescription>
                Short description of the licence.
              </FieldDescription>
              {errors?.description && errors.description.message && (
                <FieldError errors={[errors.description]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="price">Price</FieldLabel>
              <Input
                className="h-10"
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register("price", {
                  required: "Price is required.",
                  valueAsNumber: true,
                  min: {
                    value: 0,
                    message: "Price must be zero or greater.",
                  },
                })}
              />
              <FieldDescription>Licence price amount.</FieldDescription>
              {errors?.price && errors.price.message && (
                <FieldError errors={[errors.price]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="billingCycle">Billing cycle</FieldLabel>
              <Controller
                control={control}
                name="billingCycle"
                rules={{ required: "Billing cycle is required." }}
                render={({ field }) => (
                  <SearchSelect
                    className="h-10 w-full"
                    items={BILLING_CYCLE_OPTIONS}
                    value={
                      BILLING_CYCLE_OPTIONS.find(
                        (o) => o.value === field.value
                      ) ?? null
                    }
                    onChange={(item: SearchSelectIteamType | null) =>
                      field.onChange(item?.value ?? "")
                    }
                  />
                )}
              />
              <FieldDescription>
                How often the licence is billed.
              </FieldDescription>
              {errors?.billingCycle && errors.billingCycle.message && (
                <FieldError errors={[errors.billingCycle]} />
              )}
            </Field>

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
              <FieldDescription>Current licence status.</FieldDescription>
              {errors?.status && errors.status.message && (
                <FieldError errors={[errors.status]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="featureInput">Features</FieldLabel>
              <div className="flex gap-2">
                <Input
                  className="h-10"
                  id="featureInput"
                  placeholder="e.g. Unlimited users"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addFeature()
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={addFeature}>
                  Add
                </Button>
              </div>
              {features.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {features.map((feature, index) => (
                    <li
                      key={`${feature}-${index}`}
                      className="flex items-center gap-1 rounded-full bg-muted px-2 py-1 pl-3 text-xs"
                    >
                      <span>{feature}</span>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => removeFeature(index)}
                        aria-label={`Remove ${feature}`}
                      >
                        <XIcon />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <FieldDescription>
                Add features included in this licence.
              </FieldDescription>
              {errors?.features && errors.features.message && (
                <FieldError errors={[errors.features]} />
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
            <Button type="submit">{licence ? "Save changes" : "Create"}</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
