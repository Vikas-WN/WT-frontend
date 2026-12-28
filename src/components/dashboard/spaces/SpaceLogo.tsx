"use client";

import Image from "next/image";
import { useState } from "react";
import { endpoints } from "@/api/endpoints";

export function SpaceLogo({ space }: { space: { key: string; logo_version?: string | null } }) {
  const [failed, setFailed] = useState("");
  const src = space.logo_version ? `${endpoints.spaces.byKey(space.key)}/logo?v=${encodeURIComponent(space.logo_version)}` : "";
  return (
    <span aria-hidden className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-linear-to-br from-indigo-500 via-blue-600 to-cyan-600 font-semibold tracking-wide text-white shadow-sm">
      {src && failed !== src ? <Image unoptimized src={src} width={48} height={48} alt="" className="size-full bg-wt-surface-1 object-contain" onError={() => setFailed(src)} /> : space.key.slice(0, 2)}
    </span>
  );
}
