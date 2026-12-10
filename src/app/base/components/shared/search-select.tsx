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
import type { SearchSelectIteamType } from "../../types/comman"

export function SearchSelect({
  className,
  items,
  value,
  onChange,
  placeholder = "Select an option",
}: {
  className?: string
  items: SearchSelectIteamType[]
  value?: SearchSelectIteamType | null
  onChange?: (item: SearchSelectIteamType | null) => void
  placeholder?: string
}) {
  return (
    <Combobox
      items={items}
      value={value ?? null}
      onValueChange={onChange}
      itemToStringLabel={(item: SearchSelectIteamType) => item.lable}
    >
      <ComboboxInput className={className} placeholder={placeholder} />
      <ComboboxContent className="pointer-events-auto">
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: SearchSelectIteamType) => (
            <ComboboxItem key={item?.value} value={item}>
              <div className="flex cursor-pointer items-center gap-2">
                {item.logo ? (
                  <Avatar className="size-10 p-2">
                    <AvatarImage src={item?.logo} className="object-contain" />
                    <AvatarFallback>
                      {funcTrunc(item?.lable, 1)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ) : null}
                <div className="flex flex-col">
                  <span>{item?.lable}</span>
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
