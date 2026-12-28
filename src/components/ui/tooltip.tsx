"use client"

import type { ReactElement, ReactNode } from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "@/lib/utils"

/** A short label for a control whose meaning isn't written on it. Never the only place something important is said. */
export function Tooltip({
  label,
  children,
  side = "top",
  disabled = false,
  delay = 350,
  className,
}: {
  label: ReactNode
  /** The control itself; it receives the trigger's handlers. */
  children: ReactElement
  side?: "top" | "right" | "bottom" | "left"
  disabled?: boolean
  /** Milliseconds before it shows. Charts use a short one: there the label is the value itself. */
  delay?: number
  className?: string
}) {
  return (
    <TooltipPrimitive.Root disabled={disabled}>
      <TooltipPrimitive.Trigger delay={delay} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} sideOffset={8} collisionPadding={8} className="isolate z-[300]">
          <TooltipPrimitive.Popup
            className={cn(
              "max-w-64 rounded-md bg-wt-navy px-2 py-1 text-xs font-medium text-white shadow-md transition-opacity duration-[var(--wt-duration-fast)] data-ending-style:opacity-0 data-starting-style:opacity-0",
              className
            )}
          >
            {label}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
