import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { funcTrunc } from "../../func/func-trunc"
import type { SearchSelectItemType } from "../../types/common"

export function SearchSelect({
  className,
  items,
  value,
  onChange,
  placeholder = "Select an option",
}: {
  className?: string
  items: SearchSelectItemType[]
  value?: SearchSelectItemType | null
  onChange?: (item: SearchSelectItemType | null) => void
  placeholder?: string
}) {
  return (
    <Combobox
      items={items}
      value={value ?? null}
      onValueChange={onChange}
      itemToStringLabel={(item: SearchSelectItemType) => item.label}
    >
      <ComboboxInput className={className} placeholder={placeholder} />
      <ComboboxContent className="pointer-events-auto">
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: SearchSelectItemType) => (
            <ComboboxItem key={item?.value} value={item}>
              <div className="flex cursor-pointer items-center gap-2">
                {item.logo ? (
                  <Avatar className="size-10 p-2">
                    <AvatarImage src={item?.logo} className="object-contain" />
                    <AvatarFallback>
                      {funcTrunc(item?.label, 1)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ) : null}
                <div className="flex flex-col">
                  <span>{item?.label}</span>
                  <span className="text-muted-foreground">
                    {item?.description}
                  </span>
                </div>
              </div>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
