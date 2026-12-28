"use client";

import { Plus } from "lucide-react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ActiveField } from "@/components/dashboard/pulse/shared/ActiveField";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { RowActions } from "@/components/dashboard/pulse/shared/RowActions";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { InputField } from "@/components/dashboard/ui/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useCatalogEditor } from "@/hooks/pulse/useCatalogEditor";
import { hrmsService } from "@/services/hrms.service";
import type { CertificationItem } from "@/types/kpi";

type FormState = { name: string; active: boolean };
const EMPTY_FORM: FormState = { name: "", active: true };

const CATALOG = {
  load: () => hrmsService.getCertifications().then((rows) => rows ?? []),
  check: (form: FormState) => (form.name.trim() ? null : "Name is required."),
  save: (form: FormState, row: CertificationItem | null) => {
    const payload = { name: form.name.trim(), active: form.active };
    return row ? hrmsService.updateCertification(row.id, payload) : hrmsService.createCertification(payload);
  },
  remove: (id: number) => hrmsService.deleteCertification(id),
  emptyForm: EMPTY_FORM,
  words: { One: "Certification", one: "certification", all: "certifications" },
};

/** The certifications employees can pick from when they claim one in their monthly review (brownie points). */
export function CertificationsPanel() {
  const editor = useCatalogEditor<CertificationItem, FormState>(CATALOG);
  const { rows, status, form, setForm, dialog, deleteTarget } = editor;

  return (
    <div className="space-y-3">
      <SectionHeading
        title="Certifications"
        description="The list employees pick from when they claim a certification in their self-review."
        actions={<Button type="button" onClick={() => editor.openDialog(null, EMPTY_FORM)}><Plus aria-hidden />Add certification</Button>}
      />
      {status === "loading" && rows.length === 0 ? <TableRowsSkeleton rows={5} columns={2} /> : null}
      {status === "error" ? <LoadFailed what="the certifications" onRetry={editor.refresh} /> : null}
      {status === "done" && rows.length === 0 ? <EmptyState title="No certifications yet" description="Add the first one employees can claim." /> : null}
      {rows.length > 0 ? (
        <ul className="divide-y divide-wt-border overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3 px-4 py-1.5">
              <p className="min-w-0 flex-1 text-sm text-wt-text">{row.name}{row.active ? null : <Badge variant="secondary" className="ml-1.5 align-middle">Inactive</Badge>}</p>
              <RowActions name={row.name} onEdit={() => editor.openDialog(row, { name: row.name, active: row.active })} onDelete={() => editor.setDeleteTarget(row)} />
            </li>
          ))}
        </ul>
      ) : null}

      <WtFormDialog open={dialog != null} title={dialog?.row ? "Edit certification" : "Add a certification"} onClose={editor.closeDialog} onSubmit={() => void editor.submit()} submitLabel={dialog?.row ? "Save changes" : "Add certification"} loading={editor.saving} maxWidthClass="max-w-lg">
        <div className="space-y-4">
          <InputField label="Name" value={form.name} onChange={(name) => setForm((f) => ({ ...f, name }))} required placeholder="For example: AWS Certified Solutions Architect" />
          <ActiveField checked={form.active} onChange={(active) => setForm((f) => ({ ...f, active }))} hint="Shown to employees in their self-review. Turn off to retire it without deleting." />
          {editor.formError ? <p className="text-sm text-wt-danger" role="alert">{editor.formError}</p> : null}
        </div>
      </WtFormDialog>
      <ConfirmDialog open={deleteTarget != null} title="Delete this certification?" description={deleteTarget ? `"${deleteTarget.name}" will be removed. This can't be undone.` : ""} confirmLabel="Delete" tone="danger" loading={editor.deleting} onConfirm={() => void editor.confirmDelete()} onCancel={() => editor.setDeleteTarget(null)} />
    </div>
  );
}
