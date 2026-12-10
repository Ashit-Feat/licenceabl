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
import type { ProductFormType, ProductTypes } from "../../types/product-types"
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

const STATUS_OPTIONS: SearchSelectIteamType<ProductTypes["status"]>[] = [
  {
    value: "Active",
    lable: "Active",
    description: "Product is active.",
  },
  {
    value: "Archived",
    lable: "Archived",
    description: "Product is archived.",
  },
  {
    value: "Stopped",
    lable: "Stopped",
    description: "Product has been stopped.",
  },
  {
    value: "Development",
    lable: "Development",
    description: "Product is in development.",
  },
]

export function ProductForm({
  children,
  open,
  onOpenChange,
  product,
}: {
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: ProductTypes
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<ProductFormType>({
    defaultValues: {
      name: product?.name || "",
      logo: product?.logo || "",
      description: product?.description || "",
      version: product?.version || "",
      status: product?.status || "Development",
    },
  })

  function submit(body: ProductFormType) {
    const formData = new FormData()
    formData.append("name", body.name)
    formData.append("description", body.description)
    formData.append("version", body.version)
    formData.append("status", body.status)

    if (body.logo instanceof File) {
      formData.append("logo", body.logo)
    }

    console.log("FormData Entries:", Object.fromEntries(formData.entries()))
  }

  const resetValues = {
    name: product?.name || "",
    logo: product?.logo || "",
    description: product?.description || "",
    version: product?.version || "",
    status: product?.status || ("Development" as const),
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
          <SheetTitle>{product ? "Edit Product" : "Create Product"}</SheetTitle>
          <SheetDescription>
            {product
              ? "Update the product details below."
              : "Fill in the details to add a new product."}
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
                placeholder="product name . . ."
                {...register("name", {
                  required: "Name is required.",
                })}
              />
              <FieldDescription>Product name.</FieldDescription>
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
                Upload a logo for the product.
              </FieldDescription>
              {errors?.logo && errors.logo.message && (
                <FieldError errors={[errors.logo]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                placeholder="Describe the product . . ."
                {...register("description", {
                  required: "Description is required.",
                })}
              />
              <FieldDescription>
                Short description of the product.
              </FieldDescription>
              {errors?.description && errors.description.message && (
                <FieldError errors={[errors.description]} />
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="version">Version</FieldLabel>
              <Input
                className="h-10"
                id="version"
                placeholder="e.g. 1.0.0"
                {...register("version", {
                  required: "Version is required.",
                })}
              />
              <FieldDescription>Current product version.</FieldDescription>
              {errors?.version && errors.version.message && (
                <FieldError errors={[errors.version]} />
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
              <FieldDescription>Current product status.</FieldDescription>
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
            <Button type="submit">{product ? "Save changes" : "Create"}</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
