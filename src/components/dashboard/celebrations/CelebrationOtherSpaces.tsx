"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { CELEBRATION_COPY as COPY } from "@/constants/celebrationPosts";
import { GOOGLE_ACCOUNT_SETTINGS_HREF } from "@/constants/googleAccount";
import type { CelebrationChannels, CelebrationSpace } from "@/types/celebrationPosts";

interface CelebrationOtherSpacesProps {
  spaces: CelebrationSpace[];
  ownSpaces: CelebrationChannels["own_spaces"];
}

/** The reader's spaces that WebTrak isn't in yet, so nobody wonders why a space can't be chosen. */
export function CelebrationOtherSpaces({ spaces, ownSpaces }: CelebrationOtherSpacesProps) {
  if (ownSpaces === "SHOWN" && spaces.length === 0) return null;
  return (
    <section className="rounded-2xl border border-wt-border bg-wt-surface-1 p-4 text-xs text-wt-text-muted">
      <h2 className="text-sm font-semibold text-wt-text">{COPY.missingTitle}</h2>
      <p className="mt-1 leading-relaxed">{COPY.missingText}</p>
      {ownSpaces === "CONNECT" ? (
        <Link href={GOOGLE_ACCOUNT_SETTINGS_HREF} className="mt-2 inline-block font-medium text-wt-brand hover:underline">{COPY.connect}</Link>
      ) : null}
      <ul className="mt-3 flex flex-wrap gap-2">
        {spaces.map((one) => (
          <li key={one.space}>
            <a href={one.url ?? undefined} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-wt-border px-3 py-1.5 text-wt-text hover:border-wt-brand">
              {one.name}
              <ExternalLink className="size-3" aria-hidden />
              <span className="sr-only">{COPY.opensChat}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
