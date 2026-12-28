"use client";

import { useState } from "react";

import { BugAttachmentList } from "@/components/dashboard/bug-reports/BugAttachmentList";
import { BugSeverityBadge, BugStatusBadge } from "@/components/dashboard/bug-reports/BugBadges";
import { BugTechnicalDetails } from "@/components/dashboard/bug-reports/BugTechnicalDetails";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { BUG_DETAIL_COPY, BUG_REPORT_COPY as COPY, BUG_STATUS_OPTIONS } from "@/constants/bugReports";
import { useUpdateBugReport } from "@/hooks/bug-reports/useBugReports";
import type { BugReport, BugStatus } from "@/types/bugReport";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

/** One report in full. HR and Admin set its status here and leave the reporter a note. */
export function BugReportPanel({ bug, canTriage, onClose }: { bug: BugReport; canTriage: boolean; onClose: () => void }) {
  // The answer being written, until it is saved.
  const [status, setStatus] = useState<BugStatus>(bug.status);
  const [note, setNote] = useState(bug.resolution_note ?? "");
  const update = useUpdateBugReport();
  const changed = status !== bug.status || note.trim() !== (bug.resolution_note ?? "");
  const save = () => update.mutate({ id: bug.id, payload: { status, resolution_note: note.trim() || null } }, { onSuccess: onClose });

  return (
    <SidePanel
      open
      width="lg"
      title={bug.title}
      description={[BUG_DETAIL_COPY.number(bug.id), canTriage ? bug.reporter.name : null, formatApiDateTimeDisplay(bug.created_at)].filter(Boolean).join(" · ")}
      onClose={() => { if (!update.isPending) onClose(); }}
      footer={
        canTriage ? (
          <>
            <Button variant="brand" disabled={!changed || update.isPending} onClick={save}>{update.isPending ? COPY.saving : COPY.save}</Button>
            <Button variant="outline" disabled={update.isPending} onClick={onClose}>{COPY.cancel}</Button>
          </>
        ) : undefined
      }
    >
      <div className="space-y-5">
        <div className="flex gap-1.5"><BugStatusBadge status={bug.status} /><BugSeverityBadge severity={bug.severity} /></div>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-wt-text">{bug.description}</p>
        {!canTriage && bug.resolution_note ? (
          <div className="border-l-2 border-wt-border pl-3 text-sm">
            <p className="font-medium text-wt-text">{COPY.noteFrom(bug.handled_by_name)}</p>
            <p className="mt-0.5 whitespace-pre-wrap break-words text-wt-text-muted">{bug.resolution_note}</p>
          </div>
        ) : null}
        <BugAttachmentList attachments={bug.attachments ?? []} />
        <DetailList
          columns={1}
          items={[
            ...(bug.occurred_at ? [{ label: BUG_DETAIL_COPY.happened, value: formatApiDateTimeDisplay(bug.occurred_at) }] : []),
            ...(bug.page_url ? [{ label: BUG_DETAIL_COPY.page, value: <span className="break-all">{bug.page_url}</span> }] : []),
            ...(canTriage && bug.user_agent ? [{ label: BUG_DETAIL_COPY.browser, value: <span className="break-all">{bug.user_agent}</span> }] : []),
          ]}
        />
        {canTriage ? (
          <>
            <BugTechnicalDetails bug={bug} />
              <div className="space-y-4 border-t border-wt-border pt-5">
                <SelectField label={COPY.statusLabel} value={status} options={BUG_STATUS_OPTIONS.map(({ value, label }) => ({ value, label }))} onChange={(value) => setStatus(value as BugStatus)} clearSelectionOnEmptyInput={false} />
                <TextAreaField label={COPY.noteLabel} value={note} onChange={setNote} rows={3} placeholder={COPY.notePlaceholder} />
              </div>
          </>
        ) : null}
      </div>
    </SidePanel>
  );
}
