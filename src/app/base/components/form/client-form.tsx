import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { ReactNode } from "react"
import { Controller, useForm } from "react-hook-form"
import type { ClientFormTypes, ClientTypes } from "../../types/client-types"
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

const STATUS_OPTIONS: SearchSelectIteamType<ClientTypes["status"]>[] = [
  {
    value: "Active",
    lable: "Active",
    description: "Client is active.",
  },
  {
    value: "Inactive",
    lable: "Inactive",
    description: "Client is inactive.",
  },
  {
    value: "Onboarding",
    lable: "Onboarding",
    description: "Client is being onboarded.",
  },
]

export function ClientForm({
  children,
  open,
  onOpenChange,
  client,
}: {
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  client?: ClientTypes
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<ClientFormTypes>({
    defaultValues: {
      name: client?.name || "",
      email: client?.email || "",
      logo: client?.logo || "",
      phone: client?.phone || "",
      industry: client?.industry || "",
      status: client?.status || "Onboarding",
    },
  })

  function submit(body: ClientFormTypes) {
    const formData = new FormData()
    formData.append("name", body.name)
    formData.append("email", body.email)
    formData.append("phone", body?.phone || "")
    formData.append("industry", body.industry)
    formData.append("status", body.status)
    if (body.logo instanceof File) {
      formData.append("logo", body.logo)
    }
    console.log("FormData Entries:", Object.fromEntries(formData.entries()))
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open)
        if (open) {
          reset({
            name: client?.name || "",
            email: client?.email || "",
            logo: client?.logo || "",
            phone: client?.phone || "",
            industry: client?.industry || "",
            status: client?.status || "Onboarding",
          })
        }
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{client ? "Edit Client" : "Create Client"}</SheetTitle>
          <SheetDescription>
            {client
              ? "Update the client details below."
              : "Fill in the details to add a new client."}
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
                placeholder="name . . ."
                {...register("name", {
                  required: "Name is required.",
                })}
              />
              <FieldDescription>Client or company name.</FieldDescription>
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
              <FieldDescription>Upload a logo for the client.</FieldDescription>
              {errors?.logo && errors.logo.message && (
                <FieldError errors={[errors.logo]} />
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                className="h-10"
                id="email"
                type="email"
                placeholder="email@example.com"
                {...register("email", {
                  required: "Email is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address.",
                  },
                })}
              />
              <FieldDescription>Primary contact email.</FieldDescription>
              {errors?.email && errors.email.message && (
                <FieldError errors={[errors.email]} />
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="phone">Phone</FieldLabel>
              <Input
                className="h-10"
                id="phone"
                type="tel"
                placeholder="+1 555 000 0000"
                {...register("phone", {
                  required: "Phone is required.",
                })}
              />
              <FieldDescription>Contact phone number.</FieldDescription>
              {errors?.phone && errors.phone.message && (
                <FieldError errors={[errors.phone]} />
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="industry">Industry</FieldLabel>
              <Input
                className="h-10"
                id="industry"
                placeholder="e.g. Technology"
                {...register("industry", {
                  required: "Industry is required.",
                })}
              />
              <FieldDescription>
                Industry the client operates in.
              </FieldDescription>
              {errors?.industry && errors.industry.message && (
                <FieldError errors={[errors.industry]} />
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
              <FieldDescription>Current client status.</FieldDescription>
              {errors?.status && errors.status.message && (
                <FieldError errors={[errors.status]} />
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
            <Button type="submit">{client ? "Save changes" : "Create"}</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
