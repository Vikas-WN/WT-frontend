import type { ReactNode } from "react";
import Link from "next/link";

import { StatusBadge } from "@/components/learning-development/ui/forms";
import { ariaSort, TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { trainingHref } from "@/constants/learning";
import { cn } from "@/lib/utils";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { activeSortDirectionForColumn, toggleColumnSort, TRAINING_SORT_OPTIONS } from "@/utils/listSort";
import { formatUiStatusLabel } from "@/utils/statusLabel";

type TrainingRow = Record<string, unknown>;

interface TrainingsTableProps {
  label: string;
  rows: readonly TrainingRow[];
  /** Makes the name and date columns sortable. */
  sort?: { id: string; onChange: (id: string) => void };
  /** The last column: progress, an Enroll button, or Edit. */
  last?: { heading: string; hideHeading?: boolean; render: (row: TrainingRow, id: string, name: string) => ReactNode };
  showStatus?: boolean;
}

const label = (value: unknown) => {
  const raw = String(value ?? "").trim();
  return raw && raw !== "—" ? formatUiStatusLabel(raw) : "—";
};

/** Trainings as a table, or as stacked records on a phone. The name opens the training. */
export function TrainingsTable({ label: tableLabel, rows, sort, last, showStatus = true }: TrainingsTableProps) {
  const heading = (column: string, text: string) => {
    const direction = sort ? activeSortDirectionForColumn(column, sort.id, TRAINING_SORT_OPTIONS) : null;
    return (
      <th scope="col" className="px-4 py-2 text-left" aria-sort={sort ? ariaSort(direction) : undefined}>
        <TableSortHeader label={text} activeDirection={direction} sortable={Boolean(sort)} onSort={sort ? () => sort.onChange(toggleColumnSort(column, sort.id, TRAINING_SORT_OPTIONS)) : undefined} />
      </th>
    );
  };
  return (
    <div className="overflow-x-auto">
      <table aria-label={tableLabel} className="wt-stack-table w-full text-sm lg:min-w-[48rem]">
        <thead>
          <tr className="border-b border-wt-border">
            {heading("name", "Training")}
            <th scope="col" className="px-4 py-2 text-left">Category</th>
            <th scope="col" className="px-4 py-2 text-left">Type</th>
            {heading("start_date", "Dates")}
            {showStatus ? <th scope="col" className="px-4 py-2 text-left">Status</th> : null}
            {last ? <th scope="col" className="px-4 py-2 text-right">{last.hideHeading ? <span className="sr-only">{last.heading}</span> : last.heading}</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-wt-border">
          {rows.map((row) => {
            const id = String(row.id ?? "").trim();
            const name = String(row.name ?? `Training ${id}`).trim();
            const description = String(row.description ?? "").trim();
            const typeKey = String(row.type ?? "").trim().toUpperCase();
            const deadline = row.completion_deadline ? formatApiDateDisplay(String(row.completion_deadline)) : null;
            return (
              <tr key={id || name} className="transition-colors hover:bg-wt-surface-2">
                <td data-wide className="max-w-md px-4 py-2.5">
                  <Link href={trainingHref(id)} className="font-medium text-wt-text [overflow-wrap:anywhere] hover:text-wt-brand hover:underline">{name}</Link>
                  {description ? <p className="line-clamp-1 text-xs text-wt-text-muted">{description}</p> : null}
                </td>
                <td data-label="Category" className="px-4 py-2.5 text-wt-text-muted">{label(row.category)}</td>
                <td data-label="Type" className={cn("px-4 py-2.5", typeKey === "MANDATORY" ? "text-wt-text" : "text-wt-text-muted")}>
                  {label(row.type)}
                  {/* "Mandatory" as a type already says it. */}
                  {row.is_mandatory && typeKey !== "MANDATORY" ? ", mandatory" : ""}
                </td>
                <td data-label="Dates" className="px-4 py-2.5 tabular-nums lg:whitespace-nowrap text-wt-text-muted">
                  {formatApiDateDisplay(String(row.start_date ?? row.training_start ?? ""))} to {formatApiDateDisplay(String(row.end_date ?? row.training_end ?? ""))}
                  {deadline ? <span className="block text-xs text-wt-text">Due {deadline}</span> : null}
                </td>
                {showStatus ? <td data-label="Status" className="px-4 py-2.5"><StatusBadge status={String(row.status ?? "—")} /></td> : null}
                {last ? <td data-label={last.hideHeading ? undefined : last.heading} data-wide={last.hideHeading ? true : undefined} className="px-4 py-2 lg:text-right">{last.render(row, id, name)}</td> : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
