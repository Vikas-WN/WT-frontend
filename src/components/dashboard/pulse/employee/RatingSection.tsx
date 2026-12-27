"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { RatingChip } from "@/components/dashboard/pulse/employee/RatingChip";
import { PULSE_SUMMARY_COPY as COPY } from "@/constants/pulseSummaryCopy";
import { cn } from "@/lib/utils";

export interface RatingLine {
  id: string;
  name: string;
  mine: number | null | undefined;
  myComment: string;
  manager: number | null | undefined;
  managerComment: string;
}

/** One person's side of a line: who, their level, then their comment. */
function Side({ label, rating, comment, note }: { label: string; rating: number | null | undefined; comment: string; note?: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-wt-surface-2/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-wt-text-muted">{label}</p>
        <RatingChip value={rating} />
      </div>
      {note ? (
        <p className="mt-2 text-[13px] text-wt-text-faint">{note}</p>
      ) : rating != null ? (
        <p className={cn("mt-2 whitespace-pre-wrap break-words text-[13px] leading-relaxed", comment ? "text-wt-text" : "text-wt-text-faint")}>{comment || COPY.noReason}</p>
      ) : null}
    </div>
  );
}

function LineRow({ line, showManager }: { line: RatingLine; showManager: boolean }) {
  return (
    <li className="border-t border-wt-border px-4 py-3 first:border-t-0">
      <p className="text-sm font-medium text-wt-text">{line.name}</p>
      <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
        <Side label={COPY.columns.you} rating={line.mine} comment={line.myComment} />
        <Side label={COPY.columns.manager} rating={showManager ? line.manager : null} comment={line.managerComment} note={showManager ? undefined : COPY.managerPendingShort} />
      </div>
    </li>
  );
}

/** One parameter (or the values block) as a collapsible group of rated lines. */
export function RatingSection({
  title,
  lines,
  showManager,
}: {
  title: string;
  lines: RatingLine[];
  showManager: boolean;
}) {
  // Local UI state only: groups start folded, so the page opens as a short list of parameters.
  const [open, setOpen] = useState(false);
  const rated = lines.filter((l) => l.mine != null).length;

  return (
    <section className="border-t border-wt-border first:border-t-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-2 bg-wt-surface-2/60 px-4 py-2 text-left text-xs font-semibold text-wt-text-muted transition-colors hover:bg-wt-surface-2 hover:text-wt-text"
        >
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform", !open && "-rotate-90")} />
          <span className="min-w-0 flex-1 truncate">{title}</span>
          <span className="shrink-0 font-normal tabular-nums">{COPY.rated(rated, lines.length)}</span>
        </button>
      </h3>
      <div className={cn("grid transition-[grid-template-rows] duration-200", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <ul inert={!open} className="min-h-0 overflow-hidden">
          {lines.map((line) => (
            <LineRow key={line.id} line={line} showManager={showManager} />
          ))}
        </ul>
      </div>
    </section>
  );
}
