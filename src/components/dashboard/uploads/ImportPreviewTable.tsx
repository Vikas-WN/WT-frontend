import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import type { ImportDefinition } from "@/constants/bulkImports";
import { UPLOADS_COPY } from "@/constants/uploads";
import type { ImportPreview } from "@/utils/bulkImportValidation";

const COPY = UPLOADS_COPY.check;
const ROWS_SHOWN = 10;
const ISSUES_SHOWN = 50;

/** What the check found: the problems first, then the first rows as they will be sent. */
export function ImportPreviewTable({ definition, preview, onDownloadIssues }: { definition: ImportDefinition; preview: ImportPreview; onDownloadIssues: () => void }) {
  const { rows, issues, validCount } = preview;
  return (
    <div className="space-y-3" aria-live="polite">
      <p className="text-sm text-wt-text tabular-nums">
        <span className="font-semibold">{rows.length}</span> rows, <span className="font-semibold text-wt-success">{validCount}</span> valid, <span className={issues.length ? "font-semibold text-wt-danger" : "font-semibold"}>{issues.length}</span> {issues.length === 1 ? "issue" : "issues"}
      </p>
      {issues.length ? (
        <div className="rounded-lg border border-wt-danger-line bg-wt-danger-soft p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-wt-text">{COPY.fix}</p>
            <Button variant="outline" size="sm" onClick={onDownloadIssues}>{COPY.download}</Button>
          </div>
          <ul tabIndex={0} aria-label="Issues" className="mt-2 max-h-48 space-y-1 overflow-y-auto text-wt-danger">
            {issues.slice(0, ISSUES_SHOWN).map((issue, index) => <li key={index}>Row {issue.row}, {issue.field}: {issue.message}</li>)}
            {issues.length > ISSUES_SHOWN ? <li>{COPY.more}</li> : null}
          </ul>
        </div>
      ) : null}
      {rows.length ? (
        <>
          <ScrollableTable tabIndex={0} role="region" aria-label="Rows in your file" maxHeightClass="max-h-72">
            <WtTable>
              <TableHeader><TableRow>{definition.columns.map((column) => <TableHead key={column.key}>{column.key}</TableHead>)}</TableRow></TableHeader>
              <TableBody>
                {rows.slice(0, ROWS_SHOWN).map((row, index) => (
                  <TableRow key={index}>{definition.columns.map((column) => <TableCell key={column.key}>{row[column.key] || "—"}</TableCell>)}</TableRow>
                ))}
              </TableBody>
            </WtTable>
          </ScrollableTable>
          <p className="text-xs text-wt-text-muted">{COPY.first}</p>
        </>
      ) : null}
    </div>
  );
}
