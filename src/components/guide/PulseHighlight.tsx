import { ArrowRight } from "lucide-react";

import { PULSE_HANDBOOK_COPY as COPY, PULSE_JOURNEY } from "@/content/guide/pulseChapters";

/** The handbook's front door to Pulse: what it is, and who does what. */
export function PulseHighlight({ firstChapterId }: { firstChapterId: string }) {
  return (
    <section
      aria-labelledby="pulse-highlight-title"
      className="mt-8 overflow-hidden rounded-2xl border border-[var(--wt-brand)]/25 bg-[linear-gradient(135deg,var(--wt-brand-soft),transparent_70%)] p-5 sm:p-7"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--wt-brand)]">{COPY.eyebrow}</p>
      <h2 id="pulse-highlight-title" className="mt-1.5 text-xl font-semibold tracking-tight text-wt-text sm:text-2xl">
        {COPY.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-wt-text-muted">{COPY.intro}</p>
      <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {PULSE_JOURNEY.map((stop, index) => (
          <li key={stop.who} className="rounded-xl border border-wt-border bg-wt-surface-1 p-4">
            <span className="flex size-7 items-center justify-center rounded-full bg-[var(--wt-brand)] text-xs font-bold text-[var(--wt-brand-text)]">{index + 1}</span>
            <p className="mt-3 text-sm font-semibold text-wt-text">{stop.who}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-wt-text-muted">{stop.what}</p>
          </li>
        ))}
      </ol>
      <a href={`#guide-${firstChapterId}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--wt-brand)] hover:underline">
        {COPY.start} <ArrowRight className="size-4" aria-hidden />
      </a>
    </section>
  );
}
