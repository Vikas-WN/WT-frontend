"use client";

import Image from "next/image";
import { useState } from "react";

import { endpoints } from "@/api/endpoints";
import { cn } from "@/lib/utils";

const SIZES = { sm: "size-6 text-2xs", md: "size-10 text-sm", lg: "size-14 text-lg" } as const;

/** A space's picture, or the first letters of its key. Always a circle, and the picture always fills it. */
export function SpaceLogo({ space, size = "md" }: { space: { key: string; logo_version?: string | null }; size?: keyof typeof SIZES }) {
  // UI state: a picture that could not be loaded, so the letters are shown instead.
  const [failed, setFailed] = useState("");
  const src = space.logo_version ? `${endpoints.spaces.byKey(space.key)}/logo?v=${encodeURIComponent(space.logo_version)}` : "";
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-wt-brand-soft font-semibold text-wt-brand ring-1 ring-wt-border", SIZES[size])}>
      {src && failed !== src ? <Image unoptimized src={src} width={112} height={112} alt="" className="size-full bg-white object-cover" onError={() => setFailed(src)} /> : space.key.slice(0, 2)}
    </span>
  );
}
