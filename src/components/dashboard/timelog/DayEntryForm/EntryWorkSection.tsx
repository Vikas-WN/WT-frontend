"use client";

import { FieldLabel } from "@/components/dashboard/ui/forms";
import { SearchableSelectCombobox } from "@/components/dashboard/ui/SearchableSelectCombobox";
import { FORM_CONTROL_CLASS, FORM_FIELD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import type { DayEntryFormState } from "@/hooks/timelog/useDayEntryForm";
import { cn } from "@/lib/utils";
import { formatEmployeePickerLabel, formatEmployeePickerTitle } from "@/utils/employeePickerLabel";
import { subCategoriesFor, taskCategoriesForProject, type TimelogProjectOption } from "@/utils/timelog/categories";
import { ChoiceChips } from "./ChoiceChips";

const COPY = ADD_TIME_COPY.form;

function managerPlaceholder(isError: boolean, count: number) {
  if (isError) return COPY.managerError;
  return count ? COPY.managerPlaceholder : COPY.managerNone;
}

/** Project first; its managers, categories and the description unfold once it is chosen. */
export function EntryWorkSection({ state, projectOptions }: { state: DayEntryFormState; projectOptions: TimelogProjectOption[] }) {
  const { form, patch, managersQ, managerOptions, subOptions } = state;
  const project = projectOptions.find((p) => p.project_code === form.project_code);
  const taskOptions = form.project_code
    ? taskCategoriesForProject(form.project_code, projectOptions).map((task) => ({
        value: task, label: project?.task_categories.find((t) => t.value === task)?.label ?? task,
      }))
    : [];
  const managers = managerOptions.map(({ email, name, ...rest }) => ({
    value: email,
    label: formatEmployeePickerLabel({ employeeName: name, employeeEmail: email, empId: "employeeId" in rest ? rest.employeeId : undefined }),
    title: formatEmployeePickerTitle({ employeeName: name, employeeEmail: email }),
  }));

  return (
    <section aria-label={COPY.what}>
      <label className={FORM_FIELD_CLASS}>
        <FieldLabel label={COPY.project} required />
        <SearchableSelectCombobox
          value={form.project_code}
          onChange={(project_code) => patch({
            project_code,
            project_name: projectOptions.find((p) => p.project_code === project_code)?.project_name ?? project_code,
            project_manager: "",
          })}
          options={projectOptions.map((p) => ({ value: p.project_code, label: p.project_name }))}
          placeholder={COPY.projectPlaceholder}
          showChevron
        />
      </label>
      {form.project_code ? (
        <div className="wt-unfold -mx-1">
          <div className="wt-stagger flex min-h-0 flex-col gap-4 overflow-hidden px-1 pt-4 pb-1">
            <label className={FORM_FIELD_CLASS}>
              <FieldLabel label={COPY.manager} required />
              <SearchableSelectCombobox
                value={form.project_manager}
                onChange={(project_manager) => patch({ project_manager })}
                disabled={managersQ.isLoading}
                loading={managersQ.isLoading}
                loadingLabel={COPY.managerLoading}
                options={managers}
                placeholder={managerPlaceholder(managersQ.isError, managers.length)}
                showChevron
              />
            </label>
            <ChoiceChips label={COPY.task} value={form.task_category} options={taskOptions}
              onChange={(task_category) => patch({ task_category, sub_category: subCategoriesFor(form.project_code, task_category, projectOptions)[0] ?? "" })} />
            {subOptions.length ? (
              <ChoiceChips key={form.task_category} label={COPY.sub} value={form.sub_category}
                options={subOptions.map((sub) => ({ value: sub, label: sub }))} onChange={(sub_category) => patch({ sub_category })} />
            ) : null}
            <label className={FORM_FIELD_CLASS}>
              <FieldLabel label={COPY.description} required />
              <textarea className={cn(FORM_CONTROL_CLASS, "min-h-20 resize-y py-2.5")} value={form.description} rows={3}
                onChange={(e) => patch({ description: e.target.value })} placeholder={COPY.descriptionPlaceholder} />
            </label>
          </div>
        </div>
      ) : null}
    </section>
  );
}
