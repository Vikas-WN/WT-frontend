"use client";

import { useMemo } from "react";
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
import type { WebknotValueItem } from "@/types/kpi";
import { groupValuesIntoThemes } from "@/utils/valueThemes";

type FormState = { title: string; theme: string; active: boolean };
const EMPTY_FORM: FormState = { title: "", theme: "", active: true };
/** Values without a theme are listed under this name, which is not a theme itself. */
const NO_THEME = "Other";

const CATALOG = {
  load: () => hrmsService.getWebknotValues({ limit: 200 }).then((res) => res.data ?? []),
  check: (form: FormState) => (form.title.trim() ? null : "Title is required."),
  save: (form: FormState, row: WebknotValueItem | null) => {
    const payload = { title: form.title.trim(), evaluation_criteria: form.theme.trim() || null, active: form.active };
    return row ? hrmsService.updateWebknotValue(row.id, payload) : hrmsService.createWebknotValue(payload);
  },
  remove: (id: number) => hrmsService.deleteWebknotValue(id),
  emptyForm: EMPTY_FORM,
  words: { One: "Value", one: "value", all: "Webknot values" },
};

/** The company values, listed the way people answer them: by theme (a value's theme is its `evaluation_criteria`). */
export function WebknotValuesPanel() {
  const editor = useCatalogEditor<WebknotValueItem, FormState>(CATALOG);
  const { rows, status, form, setForm, dialog, deleteTarget } = editor;
  const themes = useMemo(() => groupValuesIntoThemes(rows), [rows]);
  const add = (theme = "") => editor.openDialog(null, { ...EMPTY_FORM, theme });

  return (
    <div className="space-y-3">
      <SectionHeading
        title="Webknot values"
        description={`${themes.length} themes, ${rows.length} values. Everyone gives one rating and one reason per theme each month; it makes up the values part of the score.`}
        actions={<Button type="button" onClick={() => add()}><Plus aria-hidden />Add value</Button>}
      />
      {status === "loading" && rows.length === 0 ? <TableRowsSkeleton rows={6} columns={2} /> : null}
      {status === "error" ? <LoadFailed what="the values" onRetry={editor.refresh} /> : null}
      {status === "done" && rows.length === 0 ? <EmptyState title="No values yet" description="Add the company's first value." /> : null}
      {rows.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
          {themes.map((theme) => (
            <section key={theme.key} aria-label={theme.title} className="grid border-b border-wt-border px-4 py-3 last:border-b-0 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6">
              <div className="flex items-start justify-between gap-2 md:block">
                <div>
                  <h3 className="text-sm font-semibold text-wt-text">{theme.title}</h3>
                  <p className="text-xs text-wt-text-muted">{theme.values.length} {theme.values.length === 1 ? "value" : "values"}, answered as one</p>
                </div>
                <Button type="button" variant="ghost" size="sm" className="md:-ml-2.5 md:mt-1" onClick={() => add(theme.title === NO_THEME ? "" : theme.title)} aria-label={`Add a value to ${theme.title}`}><Plus aria-hidden />Add</Button>
              </div>
              <ul className="divide-y divide-wt-border">
                {theme.values.map((row) => (
                  <li key={row.id} className="flex items-start gap-3 py-1.5">
                    <p className="min-w-0 flex-1 pt-1 text-sm text-wt-text">{row.title}{row.active ? null : <Badge variant="secondary" className="ml-1.5 align-middle">Inactive</Badge>}</p>
                    <RowActions name={row.title} onEdit={() => editor.openDialog(row, { title: row.title, theme: row.evaluation_criteria ?? "", active: row.active })} onDelete={() => editor.setDeleteTarget(row)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      <WtFormDialog open={dialog != null} title={dialog?.row ? "Edit value" : "Add a value"} onClose={editor.closeDialog} onSubmit={() => void editor.submit()} submitLabel={dialog?.row ? "Save changes" : "Add value"} loading={editor.saving} maxWidthClass="max-w-lg">
        <div className="space-y-4">
          <InputField label="Title" value={form.title} onChange={(title) => setForm((f) => ({ ...f, title }))} required placeholder="For example: owns tasks from start to end" />
          <InputField label="Theme" value={form.theme} onChange={(theme) => setForm((f) => ({ ...f, theme }))} placeholder="For example: Extreme Ownership" list="webknot-value-themes" description="Values with the same theme are rated together: one rating and one reason for the whole theme." />
          <datalist id="webknot-value-themes">{themes.filter((t) => t.title !== NO_THEME).map((t) => <option key={t.key} value={t.title} />)}</datalist>
          <ActiveField checked={form.active} onChange={(active) => setForm((f) => ({ ...f, active }))} hint="Turn off to retire it without deleting." />
          {editor.formError ? <p className="text-sm text-wt-danger" role="alert">{editor.formError}</p> : null}
        </div>
      </WtFormDialog>
      <ConfirmDialog open={deleteTarget != null} title="Delete this value?" description={deleteTarget ? `"${deleteTarget.title}" will be removed. This can't be undone.` : ""} confirmLabel="Delete" tone="danger" loading={editor.deleting} onConfirm={() => void editor.confirmDelete()} onCancel={() => editor.setDeleteTarget(null)} />
    </div>
  );
}
