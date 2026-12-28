import { ariaSort, TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { cn } from "@/lib/utils";
import type { RecordTableProps } from "@/types/recordTable";

/** One list: a dense table from 768px, and below that every row as a record with its labels. */
export function RecordTable<T>({ label, columns, rows, rowKey, sort, onSort, actions, actionsLabel }: RecordTableProps<T>) {
  const [title, ...fields] = columns;
  return (
    <>
      {/* Focusable, so the keyboard can scroll a table that is wider than its pane. */}
      <div className="hidden overflow-x-auto -outline-offset-2 md:block" tabIndex={0} role="group" aria-label={label}>
        <WtTable aria-label={label}>
          <TableHeader>
            <TableRow>
              {columns.map((column) => {
                const direction = sort?.key === column.key ? sort.direction : null;
                return (
                  <TableHead key={column.key} scope="col" aria-sort={column.sortable ? ariaSort(direction) : undefined} className={cn(column.align === "right" && "text-right")}>
                    <TableSortHeader label={column.label} sortable={column.sortable} activeDirection={direction} onSort={onSort && column.sortable ? () => onSort(column.key) : undefined} />
                  </TableHead>
                );
              })}
              {actions ? <TableHead scope="col" className="text-right">{actionsLabel}</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={rowKey(row, index)}>
                {columns.map((column) => <TableCell key={column.key} className={cn(column.align === "right" && "text-right tabular-nums", column.className)}>{column.cell(row)}</TableCell>)}
                {actions ? <TableCell className="max-w-none text-right">{actions(row)}</TableCell> : null}
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden" aria-label={label}>
        {rows.map((row, index) => (
          <li key={rowKey(row, index)} className="wt-record-card">
            <div className="wt-record-title">{title.cell(row)}</div>
            <dl className="wt-record-fields">
              {fields.map((column) => (
                <div key={column.key} className={cn("min-w-0", column.wide && "col-span-full")}><dt>{column.label}</dt><dd>{column.cell(row)}</dd></div>
              ))}
            </dl>
            {actions ? <div className="mt-3 flex flex-wrap gap-2">{actions(row)}</div> : null}
          </li>
        ))}
      </ul>
    </>
  );
}
