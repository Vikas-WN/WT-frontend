import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/** `text-2xs` is ours (see src/app/globals.css); without this the merge takes it for a text colour and drops the real one. */
const twMerge = extendTailwindMerge({ extend: { theme: { text: ["2xs"] } } })

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
