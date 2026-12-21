"use client";

import { useRef, useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { useModalPanel } from "@/components/dashboard/ui/ModalPanelContext";
import { TIME_PICKER_COPY } from "@/constants/timePicker";
import { filterTimeOptions, formatTime12, parseTimeInput, type TimeOption } from "@/utils/timelog/timeInput";

type Props = {
  /** "HH:MM" (24-hour), or "" when unset. */
  value: string;
  onChange: (value: string) => void;
  options: TimeOption[];
  "aria-label": string;
};

/**
 * A time field that takes both typing ("930", "2:30p", "14:30") and a short scrolling list, like a calendar app.
 * Opening the list scrolls to the current time; Enter or leaving the field keeps a valid typed time, and anything
 * that is not a time puts the previous value back.
 */
export function TimeCombobox({ value, onChange, options, "aria-label": ariaLabel }: Props) {
  const modalPanel = useModalPanel();
  const listRef = useRef<HTMLDivElement | null>(null);
  // UI state: the text being typed, or null while the field just shows the chosen time.
  const [typed, setTyped] = useState<string | null>(null);

  const items = typed === null ? options : filterTimeOptions(options, typed);
  const selected = items.find((o) => o.value === value) ?? null;

  const commitTyped = () => {
    const parsed = typed === null ? null : parseTimeInput(typed);
    if (parsed) onChange(parsed);
    setTyped(null);
  };

  const scrollToValue = () => {
    // After the list renders, put the chosen time at the top, as calendar apps do.
    requestAnimationFrame(() => {
      listRef.current?.querySelector(`[data-time="${value}"]`)?.scrollIntoView({ block: "start" });
    });
  };

  return (
    <Combobox
      items={items}
      filter={null}
      value={selected}
      autoHighlight
      itemToStringValue={(item: TimeOption) => item.label}
      inputValue={typed ?? (value ? formatTime12(value) : "")}
      onInputValueChange={(next, details) => {
        if (details?.reason === "item-press") return;
        setTyped(next);
      }}
      onValueChange={(item: TimeOption | null) => {
        if (item) onChange(item.value);
        setTyped(null);
      }}
      onOpenChange={(open) => (open ? scrollToValue() : commitTyped())}
    >
      <ComboboxInput
        aria-label={ariaLabel}
        placeholder={TIME_PICKER_COPY.placeholder}
        autoComplete="off"
        showTrigger={false}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={(e) => {
          if (e.key === "Enter" && typed !== null && parseTimeInput(typed) && !items.length) commitTyped();
        }}
        className="w-full"
      />
      <ComboboxContent
        side="bottom"
        sideOffset={4}
        align="start"
        container={modalPanel}
        positionMethod={modalPanel ? "absolute" : "fixed"}
        className="w-[max(var(--anchor-width),13rem)]"
      >
        <ComboboxEmpty>{TIME_PICKER_COPY.notATime}</ComboboxEmpty>
        <ComboboxList ref={listRef} className="max-h-60">
          {(item: TimeOption) => (
            <ComboboxItem key={item.value} value={item} data-time={item.value}>
              <span className="whitespace-nowrap tabular-nums">{item.label}</span>
              {item.hint ? <span className="ml-auto whitespace-nowrap pl-3 text-xs text-wt-text-muted">{item.hint}</span> : null}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
