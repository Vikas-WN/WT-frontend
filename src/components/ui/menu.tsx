"use client"

import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { cn } from "@/lib/utils"

export const Menu = MenuPrimitive.Root
export const MenuTrigger = MenuPrimitive.Trigger

export function MenuContent({
  align = "end",
  side = "bottom",
  className,
  children,
}: Pick<MenuPrimitive.Positioner.Props, "align" | "side"> & { className?: string; children: React.ReactNode }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner align={align} side={side} sideOffset={6} collisionPadding={8} className="isolate z-[260] outline-none">
        <MenuPrimitive.Popup
          className={cn(
            "min-w-44 rounded-xl border border-wt-border-md bg-wt-surface-raised p-1 text-wt-text shadow-lg outline-none transition-opacity duration-[var(--wt-duration-fast)] data-ending-style:opacity-0 data-starting-style:opacity-0",
            className
          )}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export function MenuItem({ className, danger = false, ...props }: Omit<MenuPrimitive.Item.Props, "className"> & { className?: string; danger?: boolean }) {
  return (
    <MenuPrimitive.Item
      className={cn(
        "flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-wt-surface-3 pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0",
        danger ? "text-wt-danger" : "text-wt-text [&_svg]:text-wt-text-muted",
        className
      )}
      {...props}
    />
  )
}

export function MenuSeparator() {
  return <MenuPrimitive.Separator className="my-1 h-px bg-wt-border" />
}
