"use client";

import type { CSSProperties } from "react";
import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { cn } from "@/lib/utils";
import { formatUiStatusLabel } from "@/utils/statusLabel";
import { TASK_CATEGORY_LABELS, type TimelogProjectOption } from "@/utils/timelog/categories";
import {
  isApprovedCorrection, isApprovedTimelog, isManagerTimelogDecisionActionable, isRejectedTimelog, isTimelogDraft,
} from "@/utils/timelog/employeeEditability";
import { projectManagerEmailFromEntry } from "@/utils/timelog/entryManager";
import { formatDuration } from "@/utils/timelog/entryTimes";
import { formatTimeRange12 } from "@/utils/timelog/timeInput";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import { timelogStatusBadgeClass } from "@/utils/timelog/statusTone";
import { ManagerRemark } from "../ManagerRemark";

const COPY = ADD_TIME_COPY.day;

type Props = {
  entry: DayTimelogEntry;
  index: number;
  /** Just added: the card arrives highlighted once. */
  fresh: boolean;
  /** Set right after a submit: what the entry was before it. */
  waveFrom?: "draft" | "rejected";
  removing: boolean;
  disabled: boolean;
  projectOptions: TimelogProjectOption[];
  onEdit: (entry: DayTimelogEntry) => void;
  onDelete: (entryId: number) => void;
};

export function DayEntryCard({ entry, index, fresh, waveFrom, removing, disabled, projectOptions, onEdit, onDelete }: Props) {
  const manager = projectManagerEmailFromEntry(entry);
  const range = formatTimeRange12(entry.start_time, entry.end_time);
  const task = TASK_CATEGORY_LABELS[entry.task_category] ?? entry.task_category;
  const project = resolveTimelogProjectLabel(entry, projectOptions);
  const work = entry.sub_category ? `${task} / ${entry.sub_category}` : task;
  return (
    <li data-entry-card={entry.id} data-wave={waveFrom} data-fresh={fresh || undefined} data-removing={removing || undefined} style={{ "--i": index } as CSSProperties}
      className="wt-entry-card rounded-xl border border-wt-border bg-wt-surface-1 px-4 py-3 [overflow-wrap:anywhere]">
      <div className="flex items-baseline justify-between gap-3 text-sm font-semibold text-wt-text">
        <p className="min-w-0 truncate" title={project}>{project}</p>
        <p className="shrink-0 tabular-nums">{formatDuration(entry.hours)}</p>
      </div>
      <p className="mt-0.5 truncate text-sm text-wt-text-muted" title={work}>{work}</p>
      {range ? <p className="mt-0.5 text-xs text-wt-text-muted tabular-nums">{range}</p> : null}
      {/* Two lines are always reserved so cards match; a longer description still shows in full. */}
      <p className="mt-2 min-h-[2lh] text-sm whitespace-pre-wrap text-wt-text">{entry.description}</p>
      {manager ? <p className="mt-2 truncate text-xs text-wt-text-muted" title={manager}>{ADD_TIME_COPY.form.manager}: {manager}</p> : null}
      <ManagerRemark status={entry.status} remark={entry.manager_comment} className="mt-2" />
      <div className="mt-2.5 flex min-h-7 items-center justify-between gap-2">
        <Badge variant="outline" className={cn("wt-entry-status border", timelogStatusBadgeClass(entry.status))}>{formatUiStatusLabel(entry.status)}</Badge>
        {isApprovedTimelog(entry.status) ? (
          <Button variant="ghost" size="xs" type="button" disabled={disabled} title={COPY.correctHint} onClick={() => onEdit(entry)}>
            <Pencil className="size-3.5" aria-hidden /> {COPY.correct}
          </Button>
        ) : null}
        {isManagerTimelogDecisionActionable(entry.status) && isApprovedCorrection(entry) ? (
          <span className="text-xs text-wt-text-muted">{COPY.withHr}</span>
        ) : null}
        {isRejectedTimelog(entry.status) ? (
          <Button variant="outline" size="xs" type="button" disabled={disabled} onClick={() => onEdit(entry)}>
            <RotateCcw className="size-3.5" aria-hidden /> {COPY.fix}
          </Button>
        ) : null}
        {isTimelogDraft(entry.status) ? (
          <div className="flex gap-1">
            <Button variant="ghost" size="xs" type="button" disabled={disabled} onClick={() => onEdit(entry)}>
              <Pencil className="size-3.5" aria-hidden /> {COPY.edit}
            </Button>
            <Button variant="ghost" size="xs" type="button" disabled={disabled}
              className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400" onClick={() => onDelete(entry.id)}>
              <Trash2 className="size-3.5" aria-hidden /> {COPY.remove}
            </Button>
          </div>
        ) : null}
      </div>
    </li>
  );
}
