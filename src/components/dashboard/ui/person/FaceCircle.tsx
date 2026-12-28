"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { personColor, personInitials } from "@/utils/person";

const SIZES = { xs: [24, "text-2xs"], sm: [32, "text-xs"], md: [40, "text-sm"], lg: [56, "text-lg"] } as const;

export type FaceSize = keyof typeof SIZES;

/** The photo, or the initials on the person's own colour. Decoration only: the name is always written beside it. */
export function FaceCircle({ name, photo, size = "sm", className }: { name: string; photo?: string | null; size?: FaceSize; className?: string }) {
  // UI state: the photo that failed to load, so that the initials take its place.
  const [failed, setFailed] = useState<string | null>(null);
  const [pixels, text] = SIZES[size];
  // Inline size: a global `img { height: auto }` rule outranks utility classes and squashes the photo.
  const box = { width: pixels, height: pixels };
  if (photo && photo !== failed) {
    // eslint-disable-next-line @next/next/no-img-element -- needs the session; next/image would ask for it without
    return <img src={photo} alt="" loading="lazy" onError={() => setFailed(photo)} style={box} className={cn("shrink-0 rounded-full bg-wt-surface-3 object-cover", className)} />;
  }
  return (
    <span aria-hidden style={{ ...box, backgroundColor: personColor(name) }} className={cn("grid shrink-0 place-items-center rounded-full font-semibold text-white", text, className)}>
      {personInitials(name)}
    </span>
  );
}
