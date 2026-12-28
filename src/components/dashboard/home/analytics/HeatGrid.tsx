"use client";

import { useRef, useState, type KeyboardEvent } from "react";

import { Tooltip } from "@/components/ui/tooltip";
import { ANALYTICS_COPY as COPY, CHART_TOOLTIP_DELAY_MS, SHADE_CLASS } from "@/constants/homeAnalytics";
import { cn } from "@/lib/utils";
import { shade } from "@/utils/analytics/crossFilter";

export interface HeatRow {
  id: string;
  label: string;
  /** At the end of the row, such as its total. */
  end: string;
  /** One per column; null where there is nothing to show, such as a day that hasn't come yet. */
  cells: readonly ({ value: number; detail: string } | null)[];
}

type HeatGridProps = {
  label: string;
  columns: readonly { id: string; label: string }[];
  rows: readonly HeatRow[];
  /** The value the darkest shade stands for. */
  largest: number;
  isSelected: (row: string, column: string) => boolean;
  hasSelection: boolean;
  onSelect: (row: string, column: string) => void;
};

const STEP: Record<string, readonly [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/** Rows by columns, darker for more. One stop for the Tab key; the arrow keys move inside. */
export function HeatGrid({ label, columns, rows, largest, isSelected, hasSelection, onSelect }: HeatGridProps) {
  const grid = useRef<HTMLTableElement>(null);
  const first = rows.findIndex(({ cells }) => cells.some(Boolean));
  const isNarrow = columns.every((column) => column.label.length <= 3);
  // UI state: the cell the Tab key lands on.
  const [active, setActive] = useState<string | null>(null);
  const cellKey = (row: number, column: number) => `${row}:${column}`;
  const isThere = (key: string | null) => key !== null && Boolean(rows[Number(key.split(":")[0])]?.cells[Number(key.split(":")[1])]);
  const stop = isThere(active) ? active : first < 0 ? null : cellKey(first, rows[first].cells.findIndex(Boolean));

  const move = (event: KeyboardEvent, row: number, column: number) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    for (let r = row + step[0], c = column + step[1]; rows[r] && c >= 0 && c < columns.length; r += step[0], c += step[1]) {
      if (!rows[r].cells[c]) continue;
      grid.current?.querySelector<HTMLButtonElement>(`[data-cell="${cellKey(r, c)}"]`)?.focus();
      return;
    }
  };

  return (
    <>
      <div className="mt-1 overflow-x-auto">
        <table ref={grid} aria-label={label} className="w-full table-fixed border-separate border-spacing-0.5 text-xs text-wt-text-muted" style={{ minWidth: `calc(11rem + ${columns.length} * ${isNarrow ? 1.5 : 2.75}rem)` }}>
          <thead>
            <tr><td className="w-29" />{columns.map((column) => <th key={column.id} scope="col" className="px-0.5 pb-1 text-center font-normal whitespace-nowrap">{column.label}</th>)}<td className="w-14" /></tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.id}>
                <th scope="row" className="truncate pr-2 text-left font-normal text-wt-text" title={row.label}>{row.label}</th>
                {row.cells.map((cell, c) => (
                  <td key={columns[c].id} className="p-0">
                    {cell ? (
                      <Tooltip delay={CHART_TOOLTIP_DELAY_MS} label={cell.detail}>
                        <button
                          type="button"
                          data-cell={cellKey(r, c)}
                          tabIndex={stop === cellKey(r, c) ? 0 : -1}
                          aria-label={cell.detail}
                          aria-pressed={isSelected(row.id, columns[c].id)}
                          onFocus={() => setActive(cellKey(r, c))}
                          onKeyDown={(event) => move(event, r, c)}
                          onClick={() => onSelect(row.id, columns[c].id)}
                          className={cn("block h-6 w-full min-w-5 cursor-pointer rounded-sm transition-opacity hover:ring-2 hover:ring-wt-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-text", SHADE_CLASS[shade(cell.value, largest)], hasSelection && !isSelected(row.id, columns[c].id) && "opacity-35")}
                        />
                      </Tooltip>
                    ) : <span className="block h-6" />}
                  </td>
                ))}
                <td className="pl-2 text-right tabular-nums whitespace-nowrap text-wt-text">{row.end}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex items-center justify-end gap-1 text-xs text-wt-text-muted" aria-hidden>
        {COPY.less}{SHADE_CLASS.map((className) => <span key={className} className={cn("size-3 rounded-sm", className)} />)}{COPY.more}
      </p>
    </>
  );
}
