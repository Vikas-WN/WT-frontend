"use client";

import { useRef } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";

import { GUIDE_SCREENSHOT_COPY as COPY, GUIDE_SCREENSHOT_SIZE as SIZE, guideScreenshotSrc, type GuideShot } from "@/content/guide/guideScreenshots";
import { cn } from "@/lib/utils";

/** The screenshot in the reader's theme: both are in the page, and only the matching one is displayed (and fetched). */
function ThemedShot({ shot, className }: { shot: GuideShot; className?: string }) {
  return (
    <>
      <Image src={guideScreenshotSrc(shot.id, "light")} alt={shot.caption} {...SIZE} unoptimized className={cn("h-auto w-full dark:hidden", className)} />
      <Image src={guideScreenshotSrc(shot.id, "dark")} alt={shot.caption} {...SIZE} unoptimized className={cn("hidden h-auto w-full dark:block", className)} />
    </>
  );
}

/** A framed screenshot with its caption; click to see it full size. */
export function GuideScreenshot({ shot }: { shot: GuideShot }) {
  // The native dialog gives focus trapping and Escape to close without any state of our own.
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <figure className="mt-3">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`${COPY.enlarge}: ${shot.caption}`}
        className="group relative block w-full overflow-hidden rounded-xl border border-wt-border bg-wt-surface-2 shadow-[var(--wt-shadow-sm)] transition hover:border-[var(--wt-brand)]/50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/60"
      >
        <ThemedShot shot={shot} />
        <span aria-hidden className="absolute bottom-2 right-2 flex size-8 items-center justify-center rounded-lg bg-black/60 text-white opacity-80 transition-opacity group-hover:opacity-100">
          <Maximize2 className="size-4" />
        </span>
      </button>
      <figcaption className="mt-2 text-xs leading-relaxed text-wt-text-muted">{shot.caption}</figcaption>
      <dialog
        ref={dialog}
        aria-label={shot.caption}
        onClick={() => dialog.current?.close()}
        className="m-auto w-[min(96vw,100rem)] max-w-none overflow-auto rounded-xl border border-wt-border bg-wt-surface-1 p-0 shadow-2xl backdrop:bg-black/75"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <p className="min-w-0 text-sm font-medium text-wt-text">{shot.caption}</p>
          <button type="button" aria-label={COPY.close} className="flex size-8 shrink-0 items-center justify-center rounded-lg text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text">
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <ThemedShot shot={shot} />
      </dialog>
    </figure>
  );
}
