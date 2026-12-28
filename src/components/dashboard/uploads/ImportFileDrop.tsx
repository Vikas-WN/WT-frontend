"use client";

import { useRef } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";

import { UPLOADS_COPY } from "@/constants/uploads";

const COPY = UPLOADS_COPY.file;

export function ImportFileDrop({ fileName, reading, disabled, onFile }: { fileName: string; reading: boolean; disabled: boolean; onFile: (file: File) => void }) {
  // The real file input is hidden; the button below opens it.
  const input = useRef<HTMLInputElement>(null);
  const Icon = fileName ? FileSpreadsheet : Upload;
  return (
    <>
      <input ref={input} type="file" accept=".csv,.xlsx" className="sr-only" tabIndex={-1} aria-label={COPY.label} disabled={disabled} onChange={(event) => { const file = event.target.files?.[0]; if (file) onFile(file); event.target.value = ""; }} />
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file && !disabled) onFile(file); }}
        className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-wt-border-md px-4 py-4 text-left transition-colors hover:border-wt-brand hover:bg-wt-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon className="size-5 shrink-0 text-wt-brand" aria-hidden />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{reading ? COPY.reading : fileName || COPY.drop}</span>
          <span className="block text-xs text-wt-text-muted">{COPY.limits}</span>
        </span>
      </button>
    </>
  );
}
