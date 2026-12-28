"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

import { RatingsComparison } from "@/components/dashboard/pulse/admin/RatingsComparison";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { actorName } from "@/utils/pulse/actorName";

function ReportNote({ title, text }: { title: string; text?: string | null }) {
  return (
    <div className="border-l-2 border-wt-border-md pl-3 text-sm">
      <p className="text-xs text-wt-text-muted">{title}</p>
      <p className="mt-0.5 max-w-[84ch] whitespace-pre-wrap text-wt-text">{text?.trim() || "—"}</p>
    </div>
  );
}

/** One person's months, each opening to both sides' ratings; the review itself is one click further. */
export function ReportSubmissions({ rows, onOpen }: { rows: readonly MonthlySubmissionItem[]; onOpen: (row: MonthlySubmissionItem) => void }) {
  // Which month is unfolded.
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <ul className={ROWS_PANE_CLASS}>
      {rows.map((row) => {
        const open = expanded === row.id;
        const ratings = [
          row.employee_rating_display ? `Self: ${row.employee_rating_display}` : null,
          row.manager_rating_display ? `Manager: ${row.manager_rating_display}` : null,
          row.admin_edits?.length ? "Edited by HR" : null,
        ].filter(Boolean);
        const reviewer = row.manager_review?.reviewed_by ? `, ${actorName(row.manager_review.reviewed_by_name, row.manager_review.reviewed_by)}` : "";
        return (
          <li key={row.id}>
            <button type="button" onClick={() => setExpanded(open ? null : row.id)} aria-expanded={open} className="flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-left transition-colors hover:bg-wt-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand">
              <ChevronRight aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform motion-reduce:transition-none", open && "rotate-90")} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-wt-text">{formatMonthLabel(row.month)}</span>
                <span className="block text-xs text-wt-text-muted">{ratings.join(", ") || row.cycle_label}</span>
              </span>
              {row.final_score != null ? <LevelPill score={Number(row.final_score)} short exact /> : null}
              <StatusPill status={row.review_status} />
            </button>
            {open ? (
              <div className="space-y-4 border-t border-wt-border px-4 py-4">
                <ReportNote title={`Manager comments${reviewer}`} text={row.manager_evaluation?.comments || row.manager_review?.comments} />
                {row.admin_review?.comments ? <ReportNote title="HR decision" text={row.admin_review.comments} /> : null}
                <RatingsComparison submission={row} />
                <Button type="button" variant="outline" onClick={() => onOpen(row)}>Open review</Button>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
