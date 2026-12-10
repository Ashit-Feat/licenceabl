import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ImageSquareIcon } from "@phosphor-icons/react"
import React, { useMemo } from "react"

interface ImageUploadProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  id: string
  file?: File | string | null
  className?: string
}

export const ImageUpload = ({
  className = "",
  label = "Image",
  id,
  file,
  onChange,
  ...rest
}: ImageUploadProps) => {
  const previewUrl = useMemo(() => {
    if (file instanceof File) {
      return URL.createObjectURL(file)
    }
    return file || null
  }, [file])

  return (
    <div className="flex w-full flex-col items-start gap-1.5">
      {label && (
        <FieldLabel htmlFor={id} className="ml-1">
          {label}
        </FieldLabel>
      )}
      <Input
        accept="image/*"
        className="hidden"
        id={id}
        type="file"
        onChange={onChange}
        {...rest}
      />
      <label
        className={`group flex h-28 w-28 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-zinc-500/20 bg-zinc-500/5 shadow-sm transition-all duration-200 hover:border-blue-500/30 hover:bg-blue-500/10 ${className}`}
        htmlFor={id}
      >
        {previewUrl ? (
          <img
            className="h-full w-full object-contain"
            src={previewUrl}
            alt="Preview"
          />
        ) : (
          <ImageSquareIcon
            size={30}
            className="text-zinc-500 transition-transform duration-200 group-hover:scale-105 group-hover:text-blue-500"
          />
        )}
      </label>
    </div>
  )
}
