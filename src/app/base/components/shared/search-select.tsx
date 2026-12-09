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
}: {
  className?: string
  items: SearchSelectIteamType[]
}) {
  return (
    <Combobox
      items={items}
      itemToStringLabel={(item: SearchSelectIteamType) => item.lable}
    >
      <ComboboxInput
        className={className}
        placeholder="Select a framework"
      ></ComboboxInput>
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item: SearchSelectIteamType) => (
            <ComboboxItem key={item?.value} value={item}>
              <div className="flex items-center gap-2">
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
