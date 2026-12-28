"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiError } from "@/api/error";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { notifyError, notifySuccess } from "@/lib/notify";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

interface CatalogConfig<Row extends { id: number }, Form> {
  load: () => Promise<Row[]>;
  /** What is wrong with the form, or null when it can be saved. */
  check: (form: Form) => string | null;
  save: (form: Form, row: Row | null) => Promise<unknown>;
  remove: (id: number) => Promise<unknown>;
  emptyForm: Form;
  /** One item in a message ("Value", "value") and all of them ("Webknot values"). */
  words: { One: string; one: string; all: string };
}

const messageOf = (error: unknown, fallback: string) => toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : fallback);

/** A small list HR keeps: load it, add or change one item in a dialog, and delete one after a question. */
export function useCatalogEditor<Row extends { id: number }, Form>({ load, check, save, remove, emptyForm, words }: CatalogConfig<Row, Form>) {
  // Raised to load the list again.
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((value) => value + 1), []);
  const list = useLoad(load, [tick]);
  // The open dialog: `row` is null for a new item.
  const [dialog, setDialog] = useState<{ row: Row | null } | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // The item in the delete question.
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Say so once when a load fails; the panel offers "Try again".
  useEffect(() => {
    if (list.status === "error") notifyError(`Couldn't load ${words.all}.`);
  }, [list.status, words.all]);

  const openDialog = (row: Row | null, initial: Form) => {
    setForm(initial);
    setFormError(null);
    setDialog({ row });
  };

  const submit = async () => {
    const problem = check(form);
    setFormError(problem);
    if (problem || !dialog) return;
    setSaving(true);
    try {
      await save(form, dialog.row);
      notifySuccess(`${words.One} ${dialog.row ? "updated" : "added"}.`);
      setDialog(null);
      refresh();
    } catch (error) {
      setFormError(messageOf(error, `Couldn't save this ${words.one}.`));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await remove(deleteTarget.id);
      notifySuccess(`${words.One} deleted.`);
      setDeleteTarget(null);
      refresh();
    } catch (error) {
      notifyError(messageOf(error, `Couldn't delete this ${words.one}.`));
    } finally {
      setDeleting(false);
    }
  };

  return {
    rows: list.data ?? [], status: list.status, refresh,
    dialog, form, setForm, formError, saving, openDialog, submit,
    closeDialog: () => { if (!saving) setDialog(null); },
    deleteTarget, setDeleteTarget, deleting, confirmDelete,
  };
}
