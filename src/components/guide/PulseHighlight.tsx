import { ArrowRight } from "lucide-react";

import { PULSE_HANDBOOK_COPY as COPY, PULSE_JOURNEY } from "@/content/guide/pulseChapters";

/** The handbook's front door to Pulse: what it is, and who does what. */
export function PulseHighlight({ firstChapterId }: { firstChapterId: string }) {
  return (
    <section aria-labelledby="pulse-highlight-title" className="px-4 py-6 sm:px-6">
      <p className="text-xs font-medium text-wt-text-muted">{COPY.eyebrow}</p>
      <h2 id="pulse-highlight-title" className="mt-0.5 text-lg font-semibold text-wt-text">{COPY.title}</h2>
      <p className="mt-1 max-w-[72ch] text-sm leading-6 text-wt-text-muted">{COPY.intro}</p>
      <ol className="mt-4 grid gap-4 md:grid-cols-3">
        {PULSE_JOURNEY.map((stop, index) => (
          <li key={stop.who} className="border-l-2 border-wt-border pl-3 text-sm">
            <p className="font-semibold text-wt-text">{index + 1}. {stop.who}</p>
            <p className="mt-0.5 text-wt-text-muted">{stop.what}</p>
          </li>
        ))}
      </ol>
      <a href={`#guide-${firstChapterId}`} className="mt-4 inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-wt-brand hover:underline">{COPY.start}<ArrowRight className="size-4" aria-hidden /></a>
    </section>
  );
}
