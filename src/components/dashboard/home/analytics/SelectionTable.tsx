"use client";

import { Download } from "lucide-react";

import { CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import { Button } from "@/components/ui/button";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ANALYTICS_COPY as COPY, ANALYTICS_TABLE_ROWS } from "@/constants/homeAnalytics";
import { cn } from "@/lib/utils";
import { csvCell } from "@/utils/bulkImportValidation";
import { downloadBlobFile } from "@/utils/parseSpreadsheetFile";

export interface SelectionColumn {
  label: string;
  numeric?: boolean;
}

/** The rows behind the charts, for what is selected now. The download holds all of them. */
export function SelectionTable({ title, fileName, columns, rows }: { title: string; fileName: string; columns: readonly SelectionColumn[]; rows: ReadonlyArray<readonly string[]> }) {
  const download = () =>
    downloadBlobFile(`${fileName}.csv`, new Blob([[columns.map(({ label }) => label), ...rows].map((row) => row.map((value) => csvCell(value)).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  return (
    <HomeCard title={title} note={String(rows.length)} headerRight={<Button variant="outline" size="sm" disabled={rows.length === 0} onClick={download}><Download aria-hidden />{COPY.download}</Button>}>
      {rows.length === 0 ? (
        <CardEmpty text={COPY.noMatch} />
      ) : (
        <ScrollableTable role="region" aria-label={title} maxHeightClass="">
          <table className="w-full text-sm">
          <TableHeader><TableRow>{columns.map(({ label, numeric }) => <TableHead key={label} className={cn(numeric && "text-right")}>{label}</TableHead>)}</TableRow></TableHeader>
          <TableBody>
            {rows.slice(0, ANALYTICS_TABLE_ROWS).map((row, index) => (
              <TableRow key={`${index}-${row.join("|")}`}>{row.map((value, cell) => <TableCell key={columns[cell].label} className={cn(columns[cell].numeric && "text-right tabular-nums")}>{value}</TableCell>)}</TableRow>
            ))}
          </TableBody>
          </table>
        </ScrollableTable>
      )}
      {rows.length > ANALYTICS_TABLE_ROWS ? <p className="pt-2 text-sm text-wt-text-muted">{COPY.moreRows(rows.length - ANALYTICS_TABLE_ROWS)}</p> : null}
    </HomeCard>
  );
}
