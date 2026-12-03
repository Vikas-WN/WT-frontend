"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type CheckboxProps = CheckboxPrimitive.Root.Props & {
  indeterminate?: boolean
}

/**
 * The one checkbox in WebTrak (use it instead of <input type="checkbox">).
 *
 * Unchecked: a clear border on the card surface. Checked or indeterminate: a solid brand fill with a bold tick or dash
 * in --wt-brand-text, which contrasts with the brand colour in both themes. Every colour is a token with no `dark:`
 * override, so the checked fill can never be beaten in dark mode (it was: `dark:bg-input/30` outranked the checked
 * background and the dark tick vanished). A larger invisible hit area surrounds the 16px box.
 */
function Checkbox({ className, indeterminate = false, checked, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      checked={indeterminate ? true : checked}
      aria-checked={indeterminate ? "mixed" : checked}
      className={cn(
        "peer relative inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] outline-none",
        "border-wt-border-md bg-wt-surface-1 text-[var(--wt-brand-text)]",
        "transition-[background-color,border-color,box-shadow] duration-150",
        "hover:border-[color-mix(in_srgb,var(--wt-brand)_55%,var(--wt-border-md))]",
        "data-[checked]:border-[var(--wt-brand)] data-[checked]:bg-[var(--wt-brand)] data-[checked]:hover:border-[var(--wt-brand-hover)] data-[checked]:hover:bg-[var(--wt-brand-hover)]",
        "focus-visible:ring-3 focus-visible:ring-[color-mix(in_srgb,var(--wt-brand)_30%,transparent)]",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 group-has-disabled/field:opacity-50",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-content-center text-current">
        {indeterminate ? (
          <MinusIcon className="size-3" strokeWidth={3.5} aria-hidden />
        ) : (
          <CheckIcon className="size-3" strokeWidth={3.5} aria-hidden />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
