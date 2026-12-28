"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";

import { ImportFileDrop } from "@/components/dashboard/uploads/ImportFileDrop";
import { ImportPreviewTable } from "@/components/dashboard/uploads/ImportPreviewTable";
import { ImportResult } from "@/components/dashboard/uploads/ImportResult";
import { ImportStep } from "@/components/dashboard/uploads/ImportStep";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { ImportDefinition } from "@/constants/bulkImports";
import { UPLOADS_COPY as COPY } from "@/constants/uploads";
import type { BulkImport } from "@/hooks/uploads/useBulkImport";
import { exportImportTemplatePdf } from "@/utils/importTemplatePdf";

/** Template, file, check, import: one after the other on one page. */
export function ImportWorkspace({ definition, state }: { definition: ImportDefinition; state: BulkImport }) {
  // UI-only: whether the last question is open.
  const [confirm, setConfirm] = useState(false);
  const { preview, result, busy, reading } = state;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
      <header className="px-4 py-3">
        <h2 className="text-base font-semibold text-wt-text">{definition.name}</h2>
        <p className="mt-0.5 max-w-[84ch] text-sm text-wt-text-muted">{definition.description} {definition.behavior}</p>
      </header>

      <ImportStep
        number={1}
        title={COPY.template.title}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={state.downloadTemplate}><Download aria-hidden />{COPY.template.csv}</Button>
            <Button variant="ghost" size="sm" onClick={() => void exportImportTemplatePdf(definition)}><FileText aria-hidden />{COPY.template.pdf}</Button>
          </>
        }
      >
        <p className="text-sm text-wt-text-muted">{COPY.template.hint}</p>
        <details className="text-sm">
          <summary className="min-h-6 cursor-pointer font-medium text-wt-text">{COPY.template.columns} ({definition.columns.length})</summary>
          <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
            {definition.columns.map((column) => (
              <div key={column.key} className="flex justify-between gap-3 border-b border-wt-border py-1.5">
                <dt className="font-mono text-xs text-wt-text">{column.key}{column.required ? <span className="text-wt-danger"> *</span> : null}</dt>
                <dd className="text-right text-xs text-wt-text-muted">{column.label}, {column.type ?? "text"}</dd>
              </div>
            ))}
          </dl>
        </details>
      </ImportStep>

      <ImportStep number={2} title={COPY.file.title}>
        <ImportFileDrop fileName={state.fileName} reading={reading} disabled={busy || reading} onFile={(file) => void state.read(file)} />
        {state.error ? <p role="alert" className="rounded-lg border border-wt-danger-line bg-wt-danger-soft px-3 py-2 text-sm text-wt-danger">{state.error}</p> : null}
      </ImportStep>

      {result ? null : (
        <ImportStep number={3} title={COPY.check.title}>
          {preview ? <ImportPreviewTable definition={definition} preview={preview} onDownloadIssues={state.downloadIssues} /> : <p className="text-sm text-wt-text-muted">{COPY.check.waiting}</p>}
        </ImportStep>
      )}

      {preview && !preview.issues.length && preview.rows.length ? (
        <ImportStep number={4} title={COPY.import.title}>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-wt-text">
            <Checkbox checked={state.acknowledged} onCheckedChange={(next) => state.setAcknowledged(next === true)} className="mt-0.5" />
            {COPY.import.acknowledge}
          </label>
          <Button onClick={() => setConfirm(true)} disabled={!state.canImport}>{COPY.import.action}</Button>
          {busy ? <p role="status" className="text-sm text-wt-text-muted">{COPY.import.busy}</p> : null}
        </ImportStep>
      ) : null}

      {result ? <div className="border-t border-wt-border p-4"><ImportResult message={state.resultMessage} result={result} /></div> : null}

      <ConfirmDialog
        open={confirm}
        title={`Import ${preview?.rows.length ?? 0} ${definition.name.toLowerCase()} rows?`}
        description={definition.behavior}
        confirmLabel={COPY.import.confirm}
        loading={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); void state.upload(); }}
      />
    </div>
  );
}
