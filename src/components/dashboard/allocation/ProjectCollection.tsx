"use client";

import type { CSSProperties } from "react";
import { ArrowUpRight, FolderKanban } from "lucide-react";

import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { PROJECTS_COPY as COPY } from "@/constants/allocationView";
import { PROJECT_STATE_LABEL } from "@/constants/projectRecord";
import type { ProjectCollectionProps } from "@/types/projectCollection";
import { toProjectCard } from "@/utils/projectCards";
import { cn } from "@/lib/utils";

const SHOWN_OPPORTUNITIES = 2;

/** Each project as a card: what it is, who it is for, and how far along it is. */
export function ProjectCollection({ rows, typeLabels, onSelect }: ProjectCollectionProps) {
  return (
    <div className="wt-project-collection">
      {rows.map((row, index) => {
        const card = toProjectCard(row, typeLabels);
        return (
          <button key={card.code || index} type="button" disabled={!card.code} onClick={() => onSelect(row)} className="wt-project-card group" style={{ "--i": Math.min(index, 12) } as CSSProperties}>
            <span className="flex items-center justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-wt-brand-soft text-wt-brand">
                <FolderKanban className="size-5" aria-hidden />
              </span>
              <span className={cn("wt-project-status", card.state === "active" && "wt-project-active")}>{PROJECT_STATE_LABEL[card.state]}</span>
            </span>
            <span className="block min-w-0">
              <span className="mb-1 block text-xs text-wt-text-muted">{card.code}</span>
              <span className="line-clamp-2 text-base font-semibold text-wt-text">{card.name || COPY.untitled}</span>
              <span className="mt-1.5 block truncate text-xs text-wt-text-muted">{card.client || card.type}</span>
            </span>
            {card.opportunities.length ? (
              <span className="flex flex-wrap gap-1.5">
                {card.opportunities.slice(0, SHOWN_OPPORTUNITIES).map((name, i) => (
                  <span key={i} className="max-w-full truncate rounded-md bg-wt-surface-2 px-2 py-1 text-2xs text-wt-text-muted">{name || COPY.opportunity}</span>
                ))}
                {card.opportunities.length > SHOWN_OPPORTUNITIES ? <span className="py-1 text-2xs text-wt-text-muted">{COPY.more(card.opportunities.length - SHOWN_OPPORTUNITIES)}</span> : null}
              </span>
            ) : null}
            <span className="mt-auto flex items-end gap-3 border-t border-wt-border pt-4">
              <AllocationTimeline start={card.start} end={card.end} timeline={card.timeline} className="flex-1" />
              <ArrowUpRight className="size-4 shrink-0 text-wt-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </span>
          </button>
        );
      })}
    </div>
  );
}
