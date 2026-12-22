"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { DayEntryFormProps } from "@/components/dashboard/timelog/DayEntryForm/DayEntryForm.types";
import type { DayTimelogEntry, DayTimelogEntryForm } from "@/hooks/timelog/useDayTimelog.types";
import { useTimelogManagerOptions } from "@/hooks/timelog/useTimelogManagerOptions";
import { showErrorToast } from "@/lib/toast";
import { parseApiDate } from "@/utils/apiDate";
import { subCategoriesFor, subCategoryRequired, taskCategoriesForProject } from "@/utils/timelog/categories";
import { countedEntries } from "@/utils/timelog/employeeEditability";
import { projectManagerEmailFromEntry } from "@/utils/timelog/entryManager";
import { hoursBetween, validateEntryTimes } from "@/utils/timelog/entryTimes";
import { defaultEntryTimes } from "@/utils/timelog/timeChoices";

function emptyForm(): DayTimelogEntryForm {
  return {
    project_code: "",
    project_name: "",
    project_manager: "",
    task_category: "",
    sub_category: "",
    description: "",
    ...defaultEntryTimes(),
  };
}

function formForEntry(entry: DayTimelogEntry | null): DayTimelogEntryForm {
  if (!entry) return emptyForm();
  return {
    project_code: entry.project_code ?? "",
    project_name: entry.project_name ?? "",
    project_manager: projectManagerEmailFromEntry(entry),
    task_category: entry.task_category ?? "",
    sub_category: entry.sub_category ?? "",
    description: entry.description ?? "",
    start_time: entry.start_time ?? "",
    end_time: entry.end_time ?? "",
  };
}

/** State, defaults, validation and saving for the time-entry form. */
export function useDayEntryForm({
  entry,
  projectOptions,
  actionLoading,
  onSave,
  onSaveAndSubmit,
  onUpdate,
  dayEntries,
  maxEntryHours,
  selectedDate,
  onCancel,
}: DayEntryFormProps) {
  // Form state: what the person has entered so far.
  const [form, setForm] = useState<DayTimelogEntryForm>(() => formForEntry(entry));
  // UI state: which of the two save buttons is waiting for the server.
  const [pendingSave, setPendingSave] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const isNew = !entry;
  const managersQ = useTimelogManagerOptions(form.project_code || null);
  const managerOptions = useMemo(() => {
    const fetched = managersQ.data ?? [];
    const current = form.project_manager.trim().toLowerCase();
    // Keep the entry's saved manager selectable even if no longer on the project.
    if (current && !fetched.some((emp) => emp.email === current)) {
      return [{ email: current, name: current }, ...fetched];
    }
    return fetched;
  }, [managersQ.data, form.project_manager]);

  useEffect(() => {
    setForm(formForEntry(entry));
  }, [entry]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pendingSave && !pendingSubmit && !actionLoading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onCancel, pendingSave, pendingSubmit, actionLoading]);

  // When project changes, clear an invalid manager; autofill when exactly one manager exists.
  useEffect(() => {
    if (!form.project_code) return;
    if (managersQ.isLoading || managersQ.isFetching) return;
    const fetched = managersQ.data ?? [];
    const current = form.project_manager.trim().toLowerCase();
    if (current && fetched.some((emp) => emp.email === current)) return;
    if (fetched.length === 1) {
      setForm((prev) => ({ ...prev, project_manager: fetched[0].email }));
      return;
    }
    if (current) {
      setForm((prev) => ({ ...prev, project_manager: "" }));
    }
  }, [
    form.project_code,
    form.project_manager,
    managersQ.data,
    managersQ.isLoading,
    managersQ.isFetching,
  ]);

  const subOptions =
    form.project_code && form.task_category
      ? subCategoriesFor(form.project_code, form.task_category, projectOptions)
      : [];
  const isSubRequired =
    form.project_code
      ? subCategoryRequired(form.project_code, form.task_category, projectOptions)
      : false;

  useEffect(() => {
    if (!form.project_code) {
      setForm((prev) => ({
        ...prev,
        task_category: "",
        sub_category: "",
        project_name: "",
        project_manager: "",
      }));
      return;
    }
    const cats = taskCategoriesForProject(form.project_code, projectOptions);
    if (cats.length && !cats.includes(form.task_category)) {
      const firstCat = cats[0];
      const subs = subCategoriesFor(form.project_code, firstCat, projectOptions);
      setForm((prev) => ({
        ...prev,
        task_category: firstCat,
        sub_category: subs[0] ?? "",
      }));
      return;
    }
    if (!form.task_category) return;
    const subs = subCategoriesFor(form.project_code, form.task_category, projectOptions);
    if (subs.length && !subs.includes(form.sub_category)) {
      setForm((prev) => ({ ...prev, sub_category: subs[0] ?? "" }));
    } else if (!subs.length && form.sub_category) {
      setForm((prev) => ({ ...prev, sub_category: "" }));
    }
  }, [form.project_code, form.task_category, form.sub_category, projectOptions]);

  const durationHours = hoursBetween(form.start_time, form.end_time);
  const overCap = durationHours !== null && durationHours > maxEntryHours;

  const validate = useCallback((): string | null => {
    if (!form.project_code) return "Select a project.";
    if (!form.project_manager.trim()) return "Select a project manager.";
    if (!form.task_category) return "Select a task category.";
    if (isSubRequired && !form.sub_category) return "Select a sub category.";
    if (!form.description?.trim()) return "Description is required.";
    const today = new Date();
    const selected = parseApiDate(selectedDate);
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    if (!selected || selected >= endOfToday) return "Select a valid date up to today.";
    const timesError = validateEntryTimes(form.start_time, form.end_time, maxEntryHours);
    if (timesError) return timesError;
    const hours = hoursBetween(form.start_time, form.end_time) ?? 0;
    const existing = countedEntries(dayEntries).reduce((total, other) => (other.id === entry?.id ? total : total + other.hours), 0);
    if (existing + hours > 24) return "Total hours for this day would exceed 24.";
    return null;
  }, [form, isSubRequired, entry, dayEntries, selectedDate, maxEntryHours]);

  const handleSaveAndSubmit = useCallback(() => {
    const error = validate();
    if (error) {
      showErrorToast(error);
      return;
    }
    setPendingSubmit(true);
    Promise.resolve(onSaveAndSubmit(form)).finally(() => setPendingSubmit(false));
  }, [form, validate, onSaveAndSubmit]);

  const handleSave = useCallback(() => {
    const error = validate();
    if (error) {
      showErrorToast(error);
      return;
    }
    setPendingSave(true);
    const action = isNew ? onSave(form) : onUpdate(entry!.id, form);
    Promise.resolve(action).finally(() => setPendingSave(false));
  }, [form, validate, isNew, onSave, onUpdate, entry]);

  const patch = useCallback((changes: Partial<DayTimelogEntryForm>) => setForm((prev) => ({ ...prev, ...changes })), []);

  return {
    form,
    patch,
    isNew,
    busy: pendingSave || pendingSubmit,
    pendingSave,
    pendingSubmit,
    managersQ,
    managerOptions,
    subOptions,
    durationHours,
    overCap,
    handleSave,
    handleSaveAndSubmit,
  };
}

export type DayEntryFormState = ReturnType<typeof useDayEntryForm>;
