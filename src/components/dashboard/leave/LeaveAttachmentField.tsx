"use client";

import { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { Button } from "@/components/ui/button";
import { RequiredMark } from "@/components/ui/required-mark";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import { showErrorToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { documentHref } from "@/utils/documentLinks";
import { LEAVE_ATTACHMENT_ACCEPT, LEAVE_ATTACHMENT_COPY as COPY, leaveAttachmentFileProblem } from "@/utils/leaveAttachmentRules";

type LeaveAttachmentFieldProps = { file: File | null; storedUrl?: string | null; disabled: boolean; onChange: (file: File | null) => void };

/** The client's approval email, for people who work at a client's office. The file is checked here and uploaded on submit. */
export function LeaveAttachmentField({ file, storedUrl, disabled, onChange }: LeaveAttachmentFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const storedHref = documentHref(storedUrl);
  const pick = (next: File | undefined) => {
    if (!next) return;
    const problem = leaveAttachmentFileProblem(next);
    if (problem) showErrorToast(problem);
    else onChange(next);
  };
  return (
    <div className="space-y-1.5">
      <label htmlFor="leave-client-approval-email" className="block text-sm font-medium text-wt-text">{COPY.label} <RequiredMark /></label>
      <p id="leave-attachment-hint" className="text-xs text-wt-text-muted">{COPY.hint}</p>
      <input
        ref={inputRef} id="leave-client-approval-email" type="file" accept={LEAVE_ATTACHMENT_ACCEPT} className="peer sr-only" aria-describedby="leave-attachment-hint" disabled={disabled}
        onChange={(event) => { pick(event.target.files?.[0]); event.target.value = ""; }}
      />
      <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border border-wt-border px-3 py-2 peer-focus-visible:border-wt-brand">
        <Paperclip className="size-4 shrink-0 text-wt-text-muted" aria-hidden />
        {file ? (
          <span className="min-w-0 flex-1 truncate text-sm text-wt-text" title={file.name}>{file.name}</span>
        ) : storedHref ? (
          <a href={storedHref} target="_blank" rel="noopener noreferrer" className={cn(LINK_CLASS, "min-w-0 flex-1 truncate text-sm")}>{COPY.attached} · {COPY.view}</a>
        ) : (
          <span className="min-w-0 flex-1 text-sm text-wt-text-muted">{LEAVE_PAGE_COPY.form.noFile}</span>
        )}
        <Button type="button" variant="outline" size="sm" tabIndex={-1} disabled={disabled} onClick={() => inputRef.current?.click()}>{file || storedHref ? COPY.replace : COPY.choose}</Button>
        {file ? <Button type="button" variant="ghost" size="icon-sm" aria-label={COPY.remove} disabled={disabled} onClick={() => onChange(null)}><X className="size-4" aria-hidden /></Button> : null}
      </div>
    </div>
  );
}
