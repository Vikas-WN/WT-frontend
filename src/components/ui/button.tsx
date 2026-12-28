import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  // Soft focus-visible:ring-* glows looked like a light halo after click.
  // Keyboard focus uses the global :focus-visible outline in globals.css.
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,opacity] duration-[var(--wt-duration-fast)] select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-wt-brand text-wt-brand-text hover:bg-wt-brand-hover active:bg-[var(--wt-brand-active)]",
        brand:
          "bg-wt-brand text-wt-brand-text hover:bg-wt-brand-hover active:bg-[var(--wt-brand-active)]",
        outline:
          "border-wt-border-md bg-wt-surface-1 text-wt-text hover:bg-wt-surface-3 aria-expanded:bg-wt-surface-3",
        secondary:
          "bg-wt-surface-3 text-wt-text hover:bg-[color-mix(in_srgb,var(--wt-text)_10%,var(--wt-surface-1))] aria-expanded:bg-wt-surface-3",
        ghost:
          "text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text aria-expanded:bg-wt-surface-3",
        destructive:
          "bg-[#c81e2b] text-white hover:bg-[#a81823]",
        link: "text-wt-brand underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-[var(--wt-control)] gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-[var(--wt-control-sm)] gap-1 rounded-md px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-[calc(var(--wt-control)-0.25rem)] gap-1.5 rounded-lg px-2.5 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-[var(--wt-control-lg)] gap-2 px-4 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-[var(--wt-control)]",
        "icon-xs":
          "size-[var(--wt-control-sm)] rounded-md in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-[calc(var(--wt-control)-0.25rem)] rounded-lg in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-[var(--wt-control-lg)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  render,
  nativeButton,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  // Base UI defaults nativeButton=true. Only opt out for non-button renders
  // (e.g. Next.js Link). Combobox/InputGroup still render real <button>s via
  // `render`, so auto-forcing false whenever `render` is set is incorrect.
  return (
    <ButtonPrimitive
      data-slot="button"
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      render={render}
      {...(nativeButton !== undefined ? { nativeButton } : {})}
      {...props}
    />
  )
}

export { Button, buttonVariants }
