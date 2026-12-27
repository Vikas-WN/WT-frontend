"use client";

import { useRef, useState } from "react";
import { ArrowRight, TrendingUp, X } from "lucide-react";

import { PathToPromotionPanel } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionPanel";
import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";
import { cn } from "@/lib/utils";
import { useNextBandKpis } from "@/hooks/career/useNextBandKpis";

function BandChips({ current, next }: { current: string; next: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
      <span className="rounded-lg border border-wt-border bg-wt-surface-1 px-2 py-1 text-wt-text">{current}</span>
      <ArrowRight className="size-3.5 text-wt-text-muted" aria-hidden />
      <span className="rounded-lg bg-[var(--wt-brand)] px-2 py-1 text-[var(--wt-brand-text)]">{next}</span>
    </span>
  );
}

/**
 * "Path to Promotion" at the top of My review: where you are and what comes next at a glance, with the next band's KPIs
 * in a side panel, so they can be read from any step without losing your place.
 */
export function PathToPromotionCard({ className }: { className?: string }) {
  const { data } = useNextBandKpis();
  const dialog = useRef<HTMLDialogElement>(null);
  // UI-only: the list is rendered once the panel has been opened.
  const [opened, setOpened] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
        className={cn("group flex w-full flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[var(--wt-brand)]/30 bg-[linear-gradient(100deg,var(--wt-brand-soft),transparent_75%)] px-4 py-3 text-left transition hover:border-[var(--wt-brand)]/60 hover:shadow-[var(--wt-shadow-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/60 sm:px-5", className)}
      >
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--wt-brand)] text-[var(--wt-brand-text)]">
          <TrendingUp className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-wt-text">{COPY.title}</span>
          <span className="block text-xs text-wt-text-muted">{COPY.hint}</span>
        </span>
        <span className="flex w-full items-center justify-between gap-4 sm:w-auto">
          {data?.current_band && data.next_band ? <BandChips current={data.current_band} next={data.next_band} /> : null}
          <span className="ml-auto flex items-center gap-1 text-sm font-semibold text-[var(--wt-brand)]">
            {COPY.open} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </span>
      </button>

      {/* The native dialog handles focus and Escape; a click on the backdrop (the dialog itself) closes it. */}
      <dialog
        ref={dialog}
        aria-label={COPY.title}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="wt-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-[40rem] border-l border-wt-border bg-wt-bg p-0 text-wt-text shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-wt-border bg-wt-surface-1 px-4 py-3 sm:px-5">
            <h2 className="text-base font-semibold text-wt-text">{COPY.title}</h2>
            <button
              type="button"
              aria-label={COPY.close}
              onClick={() => dialog.current?.close()}
              className="flex size-9 items-center justify-center rounded-lg text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text"
            >
              <X className="size-4" aria-hidden />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">{opened ? <PathToPromotionPanel /> : null}</div>
        </div>
      </dialog>
    </>
  );
}
