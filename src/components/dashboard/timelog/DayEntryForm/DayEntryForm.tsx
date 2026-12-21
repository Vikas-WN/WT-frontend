"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { useTimelogManagerOptions } from "@/hooks/timelog/useTimelogManagerOptions";
import {
  subCategoriesFor,
  subCategoryRequired,
  taskCategoriesForProject,
} from "@/utils/timelog/categories";
import {
  FORM_CONTROL_CLASS,
  FORM_FIELD_CLASS,
  MODAL_BODY_CLASS,
  MODAL_FOOTER_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_OVERLAY_CLASS,
  MODAL_PANEL_CLASS,
  SECTION_TITLE_CLASS,
} from "@/components/dashboard/ui/uiLayout";
import { cn } from "@/lib/utils";
import type { DayEntryFormProps } from "./DayEntryForm.types";
import type { DayTimelogEntry, DayTimelogEntryForm } from "@/hooks/timelog/useDayTimelog.types";
import { projectManagerEmailFromEntry } from "@/utils/timelog/entryManager";
import {
  formatEmployeePickerLabel,
  formatEmployeePickerTitle,
} from "@/utils/employeePickerLabel";
import { FieldLabel } from "@/components/dashboard/ui/forms";
import { apiDateToInputValue, inputValueToApiDate, parseApiDate } from "@/utils/apiDate";
import { SearchableSelectCombobox } from "@/components/dashboard/ui/SearchableSelectCombobox";
import { showErrorToast } from "@/lib/toast";
import { defaultEntryTimes } from "@/utils/timelog/timeChoices";
import { shiftEndWithStart, timeOptions } from "@/utils/timelog/timeInput";
import { TIME_PICKER_COPY } from "@/constants/timePicker";
import { TimeCombobox } from "./TimeCombobox";
import { formatDuration, hoursBetween, validateEntryTimes } from "@/utils/timelog/entryTimes";

function EntryDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const date = parseApiDate(value);
  const label = date?.toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long",
  }) ?? "Select date";
  const today = apiDateToInputValue(new Date().toLocaleDateString("en-GB"));
  return (
    <div className={cn(FORM_FIELD_CLASS, "col-span-2 sm:col-span-1")}>
      <FieldLabel label="Date" required />
      <div className="relative">
        <button type="button" className={cn(FORM_CONTROL_CLASS, "w-full text-left whitespace-nowrap")}
          onClick={() => {
            try { input.current?.showPicker?.(); }
            catch { input.current?.focus(); }
          }}>
          {label}
        </button>
        <input ref={input} type="date" aria-label="Entry date" value={apiDateToInputValue(value)}
          max={today} onChange={(e) => onChange(inputValueToApiDate(e.target.value))}
          className="absolute bottom-0 left-0 h-px w-px opacity-0" />
      </div>
    </div>
  );
}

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

export function DayEntryForm({
  entry,
  projectOptions,
  actionLoading,
  onSave,
  onSaveAndSubmit,
  onUpdate,
  dayTotalHours,
  maxEntryHours,
  selectedDate,
  onDateChange,
  onCancel,
}: DayEntryFormProps) {
  const [form, setForm] = useState<DayTimelogEntryForm>(() => formForEntry(entry));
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
    const existing = entry ? dayTotalHours - entry.hours : dayTotalHours;
    if (existing + hours > 24) return "Total hours for this day would exceed 24.";
    return null;
  }, [form, isSubRequired, entry, dayTotalHours, selectedDate, maxEntryHours]);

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

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={MODAL_OVERLAY_CLASS}
      role="presentation"
      onClick={() => {
        if (!pendingSave && !pendingSubmit && !actionLoading) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-entry-form-title"
        className={cn(MODAL_PANEL_CLASS, "wt-soft-in max-w-lg")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={MODAL_HEADER_CLASS}>
          <h2 id="day-entry-form-title" className={SECTION_TITLE_CLASS}>
            {isNew ? "Add entry" : "Edit entry"}
          </h2>
        </div>

        <div className={cn(MODAL_BODY_CLASS, "flex flex-col gap-4")}>
          <label className={FORM_FIELD_CLASS}>
            <FieldLabel label="Project" required />
            <SearchableSelectCombobox
              value={form.project_code}
              onChange={(project_code) => {
                const selected = projectOptions.find((p) => p.project_code === project_code);
                setForm((prev) => ({
                  ...prev,
                  project_code,
                  project_name: selected?.project_name ?? project_code,
                  project_manager: "",
                }));
              }}
              options={projectOptions.map((p) => ({
                value: p.project_code,
                label: p.project_name,
              }))}
              placeholder="Search projects…"
              showChevron
            />
          </label>



          {form.project_code ? (
            <label className={FORM_FIELD_CLASS}>
              <FieldLabel label="Project Manager" required />
              <SearchableSelectCombobox
                value={form.project_manager}
                onChange={(project_manager) =>
                  setForm((prev) => ({
                    ...prev,
                    project_manager,
                  }))
                }
                disabled={managersQ.isLoading}
                loading={managersQ.isLoading}
                loadingLabel="Loading managers…"
                options={managerOptions.map((employee) => ({
                  value: employee.email,
                  label: formatEmployeePickerLabel({
                    employeeName: employee.name,
                    employeeEmail: employee.email,
                    empId: employee.employeeId,
                  }),
                  title: formatEmployeePickerTitle({
                    employeeName: employee.name,
                    employeeEmail: employee.email,
                  }),
                }))}
                placeholder={
                  managersQ.isError
                    ? "Could not load managers"
                    : managerOptions.length
                      ? "Search project managers…"
                      : "No managers assigned to this project"
                }
                showChevron
              />
            </label>
          ) : null}

          {form.project_code ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={FORM_FIELD_CLASS}>
                <FieldLabel label="Task category" required />
                <select
                  className={FORM_CONTROL_CLASS}
                  value={form.task_category}
                  onChange={(e) => {
                    const task_category = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      task_category,
                      sub_category: subCategoriesFor(prev.project_code, task_category, projectOptions)[0] ?? "",
                    }));
                  }}
                >
                  {taskCategoriesForProject(form.project_code, projectOptions).map((task) => (
                    <option key={task} value={task}>{projectOptions.find((p) => p.project_code === form.project_code)?.task_categories.find((t) => t.value === task)?.label ?? task}</option>
                  ))}
                </select>
              </label>
              {subOptions.length ? (
                <label className={FORM_FIELD_CLASS}>
                  <FieldLabel label="Sub category" required />
                  <select
                    className={FORM_CONTROL_CLASS}
                    value={form.sub_category}
                    onChange={(e) => setForm((prev) => ({ ...prev, sub_category: e.target.value }))}
                  >
                    {subOptions.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
                  </select>
                </label>
              ) : null}
            </div>
          ) : null}

          {form.project_code ? (
            <label className={FORM_FIELD_CLASS}>
              <FieldLabel label="Description" required />
              <textarea
                className={cn(FORM_CONTROL_CLASS, "min-h-20 resize-y py-2.5")}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Description"
                rows={3}
              />
            </label>
          ) : null}

          {form.project_code ? (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)]">
                {isNew ? <EntryDatePicker value={selectedDate} onChange={onDateChange} /> : (
                  <div className={FORM_FIELD_CLASS}>
                    <FieldLabel label="Date" />
                    <span className={FORM_CONTROL_CLASS}>{parseApiDate(selectedDate)?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) ?? selectedDate}</span>
                  </div>
                )}
                <div className={FORM_FIELD_CLASS}>
                  <FieldLabel label="From" required />
                  <TimeCombobox
                    aria-label={TIME_PICKER_COPY.fromLabel}
                    value={form.start_time}
                    options={timeOptions({ current: form.start_time })}
                    onChange={(start_time) => setForm((prev) => ({ ...prev, start_time, end_time: shiftEndWithStart(prev.start_time, prev.end_time, start_time) }))}
                  />
                </div>
                <div className={FORM_FIELD_CLASS}>
                  <FieldLabel label="To" required />
                  <TimeCombobox
                    aria-label={TIME_PICKER_COPY.toLabel}
                    value={form.end_time}
                    options={timeOptions({ after: form.start_time || undefined, current: form.end_time })}
                    onChange={(end_time) => setForm((prev) => ({ ...prev, end_time }))}
                  />
                </div>
              </div>
              <p className={cn("text-xs", overCap ? "font-medium text-rose-600 dark:text-rose-400" : "text-wt-text-muted")} aria-live="polite">
                {durationHours !== null
                  ? `Time logged: ${formatDuration(durationHours)}.`
                  : entry && !entry.start_time
                    ? `Logged earlier as ${entry.hours}h with no times — enter the from and to times.`
                    : "Time logged is worked out from the from and to times."}
                {` Up to ${formatDuration(maxEntryHours)} per entry.`}
                {overCap ? ` ${TIME_PICKER_COPY.overCap}` : null}
              </p>
            </div>
          ) : null}
        </div>

        <div className={cn(MODAL_FOOTER_CLASS, "flex-wrap sm:flex-nowrap")}>
          <Button
            variant="outline"
            size="sm"
            type="button"
            disabled={pendingSave || pendingSubmit}
            onClick={handleSave}
          >
            {pendingSave ? "Saving" : "Save Draft"}
          </Button>
          <Button
            variant="brand"
            size="sm"
            type="button"
            disabled={pendingSave || pendingSubmit}
            onClick={handleSaveAndSubmit}
          >
            {pendingSubmit ? "Submitting" : "Submit"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            type="button"
            disabled={actionLoading || pendingSave || pendingSubmit}
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
