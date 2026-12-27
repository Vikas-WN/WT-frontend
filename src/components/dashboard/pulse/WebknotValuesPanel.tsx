"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { InputField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  MODAL_BODY_CLASS,
  MODAL_FOOTER_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_OVERLAY_CLASS,
  MODAL_PANEL_CLASS,
} from "@/components/dashboard/ui/uiLayout";
import { ModalPortal } from "@/components/dashboard/ui/ModalPortal";
import { ApiError } from "@/api/error";
import { hrmsService } from "@/services/hrms.service";
import type { WebknotValueItem, WebknotValueWritePayload } from "@/types/kpi";
import { notifyError, notifySuccess } from "@/lib/notify";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { groupValuesIntoThemes } from "@/utils/valueThemes";

type FormState = {
  title: string;
  evaluationCriteria: string;
  active: boolean;
};

const EMPTY_FORM: FormState = { title: "", evaluationCriteria: "", active: true };

/** Admin CRUD for the Webknot values catalog, shown the way people answer it: one card per theme (Extreme Ownership,
 *  Radical Honesty, ...), each listing the values it covers. A value's theme is its `evaluation_criteria`. */
export function WebknotValuesPanel() {
  const [reloadTick, setReloadTick] = useState(0);
  const refresh = useCallback(() => setReloadTick((t) => t + 1), []);

  const rowsQuery = useLoad(
    () => hrmsService.getWebknotValues({ limit: 200 }).then((res) => res.data ?? []),
    [reloadTick]
  );
  const rows: WebknotValueItem[] = useMemo(() => rowsQuery.data ?? [], [rowsQuery.data]);
  const status = rowsQuery.status;

  useEffect(() => {
    if (status === "error") notifyError("Couldn't load WebKnot values.");
  }, [status]);

  const [dialog, setDialog] = useState<{ mode: "add" | "edit"; row?: WebknotValueItem } | null>(
    null
  );
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<WebknotValueItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const themes = useMemo(() => groupValuesIntoThemes(rows), [rows]);

  const openAdd = (theme = "") => {
    setForm({ ...EMPTY_FORM, evaluationCriteria: theme });
    setFormError(null);
    setDialog({ mode: "add" });
  };

  const openEdit = (row: WebknotValueItem) => {
    setForm({
      title: row.title,
      evaluationCriteria: row.evaluation_criteria ?? "",
      active: row.active,
    });
    setFormError(null);
    setDialog({ mode: "edit", row });
  };

  const submit = async () => {
    if (!form.title.trim()) {
      setFormError("Title is required.");
      return;
    }
    setFormError(null);
    setSaving(true);
    const payload: WebknotValueWritePayload = {
      title: form.title.trim(),
      evaluation_criteria: form.evaluationCriteria.trim() || null,
      active: form.active,
    };
    try {
      if (dialog?.mode === "edit" && dialog.row) {
        await hrmsService.updateWebknotValue(dialog.row.id, payload);
        notifySuccess("Value updated.");
      } else {
        await hrmsService.createWebknotValue(payload);
        notifySuccess("Value added.");
      }
      setDialog(null);
      refresh();
    } catch (error) {
      setFormError(
        toUserFriendlyApiErrorMessage(
          error,
          error instanceof ApiError ? error.message : "Couldn't save this value."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await hrmsService.deleteWebknotValue(deleteTarget.id);
      notifySuccess("Value deleted.");
      setDeleteTarget(null);
      refresh();
    } catch (error) {
      notifyError(
        toUserFriendlyApiErrorMessage(
          error,
          error instanceof ApiError ? error.message : "Couldn't delete this value."
        )
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">Webknot values</h3>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            {themes.length} themes · {rows.length} values. Everyone gives one rating and one reason per theme each month; it
            makes up the values part of the score.
          </p>
        </div>
        <Button type="button" onClick={() => openAdd()} className="shrink-0">
          <Plus className="mr-1.5 size-4" /> Add value
        </Button>
      </div>

      {status === "loading" ? (
        <SectionLoading label="" />
      ) : status === "error" ? (
        <EmptyState
          title="Couldn't Load Values"
          className="py-12"
          action={
            <Button type="button" variant="outline" size="sm" onClick={refresh}>
              Try again
            </Button>
          }
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No Values Yet"
          description="Add the company's first WebKnot value."
          icon={<Sparkles className="size-6" />}
          className="py-12"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {themes.map((theme) => (
            <section key={theme.key} className="flex flex-col rounded-2xl border border-wt-border bg-wt-surface-1">
              <header className="flex items-center justify-between gap-2 border-b border-wt-border px-4 py-3">
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-semibold text-wt-text">{theme.title}</h4>
                  <p className="text-[11px] text-wt-text-muted">
                    {theme.values.length} {theme.values.length === 1 ? "value" : "values"} · answered as one
                  </p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => openAdd(theme.title === "Other" ? "" : theme.title)} aria-label={`Add a value to ${theme.title}`}>
                  <Plus className="size-3.5" /> Add
                </Button>
              </header>
              <ul className="divide-y divide-wt-border">
                {theme.values.map((row) => (
                  <li key={row.id} className="group/value flex items-start gap-2 px-4 py-2.5">
                    <p className="min-w-0 flex-1 text-sm text-wt-text">
                      {row.title}
                      {!row.active ? (
                        <Badge variant="secondary" className="ml-1.5 align-middle">
                          Inactive
                        </Badge>
                      ) : null}
                    </p>
                    <div className="flex shrink-0 gap-0.5 opacity-70 transition-opacity group-hover/value:opacity-100 md:opacity-0 md:focus-within:opacity-100">
                      <Button type="button" variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label={`Edit ${row.title}`}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label={`Delete ${row.title}`}>
                        <Trash2 className="size-3.5 text-rose-600" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {dialog ? (
        <ModalPortal onEscape={saving ? undefined : () => setDialog(null)}>
          <div
            className={MODAL_OVERLAY_CLASS}
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget && !saving) setDialog(null);
            }}
          >
            <div role="dialog" aria-modal="true" className={MODAL_PANEL_CLASS}>
              <div className={MODAL_HEADER_CLASS}>
                <h2 className="text-base font-semibold text-wt-text">
                  {dialog.mode === "add" ? "Add a value" : "Edit value"}
                </h2>
              </div>
              <div className={MODAL_BODY_CLASS}>
                <div className="space-y-4">
                  <InputField
                    label="Title"
                    value={form.title}
                    onChange={(v) => setForm((f) => ({ ...f, title: v }))}
                    required
                    placeholder="e.g. Owns tasks end-to-end without pushing blame"
                  />
                  <div>
                    <InputField
                      label="Theme"
                      value={form.evaluationCriteria}
                      onChange={(v) => setForm((f) => ({ ...f, evaluationCriteria: v }))}
                      placeholder="e.g. Extreme Ownership"
                      list="webknot-value-themes"
                      description="Values with the same theme are rated together: one rating and one reason for the whole theme."
                    />
                    <datalist id="webknot-value-themes">
                      {themes.filter((t) => t.title !== "Other").map((t) => (
                        <option key={t.key} value={t.title} />
                      ))}
                    </datalist>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-wt-text">
                    <Checkbox
                      checked={form.active}
                      onCheckedChange={(v) => setForm((f) => ({ ...f, active: Boolean(v) }))}
                    />
                    Active
                  </label>
                  {formError ? (
                    <p className="text-sm text-destructive" role="alert">
                      {formError}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className={MODAL_FOOTER_CLASS}>
                <Button type="button" variant="outline" onClick={() => setDialog(null)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="button" variant="brand" onClick={() => void submit()} disabled={saving}>
                  {saving ? "Saving…" : dialog.mode === "add" ? "Add value" : "Save changes"}
                </Button>
              </div>
            </div>
          </div>
        </ModalPortal>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this value?"
        description={deleteTarget ? `"${deleteTarget.title}" will be removed. This can't be undone.` : ""}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
