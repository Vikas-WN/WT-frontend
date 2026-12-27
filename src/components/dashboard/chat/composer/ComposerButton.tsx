"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { ariaKeys, keyLabel } from "@/lib/keyLabel";
import { cn } from "@/lib/utils";

interface Props extends Omit<ComponentProps<"button">, "children"> {
  icon: LucideIcon;
  label: string;
  /** "Mod+B": shown in the tooltip. */
  keys?: string;
  /** For a button that switches something on or off. */
  active?: boolean;
}

/** A small icon button of the composer, with a tooltip that names it and its keyboard shortcut. Pressing it leaves the text selected. */
export function ComposerButton({ icon: Icon, label, keys = "", active, className, ...rest }: Props) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        type="button"
        aria-label={label}
        aria-pressed={active}
        aria-keyshortcuts={ariaKeys(keys)}
        onMouseDown={(e) => e.preventDefault()}
        {...rest}
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)] disabled:opacity-40",
          active ? "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]" : "text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text",
          className
        )}
      >
        <Icon className="size-4" aria-hidden />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={6} className="z-[260]">
          <Tooltip.Popup className="rounded-md bg-wt-text px-2 py-1 text-xs font-medium text-wt-surface-1 shadow-md">
            {label}
            {keys ? <span className="ml-1.5 opacity-70">{keyLabel(keys)}</span> : null}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
