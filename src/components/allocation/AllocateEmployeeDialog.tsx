"use client";

import { AllocateSteps } from "@/components/allocation/AllocateSteps";
import { AllocationDetailsFields } from "@/components/allocation/AllocationDetailsFields";
import { AllocationEffect } from "@/components/allocation/AllocationEffect";
import { EmployeeCurrentAllocations } from "@/components/allocation/EmployeeCurrentAllocations";
import { InternalEmployeeSelect } from "@/components/allocation/InternalEmployeeSelect";
import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { SelectField } from "@/components/dashboard/ui/forms";
import { ALLOCATE_FORM_COPY as COPY, ALLOCATE_STEPS } from "@/constants/allocateForm";
import { UI_COPY } from "@/constants/uiCopy";
import { useAllocateForm, type AllocateFormOptions } from "@/hooks/allocation/useAllocateForm";
import { useEmployeeProjects } from "@/hooks/allocation/useEmployeeProjects";

/** Puts someone on a project, or changes an allocation. It shows what the person is on, and what saving would do. */
export function AllocateEmployeeDialog(props: AllocateFormOptions) {
  const { open, onClose, projects, enabled } = props;
  const state = useAllocateForm(props);
  const { form, set, step, stepIndex, isEdit, saving } = state;
  const person = useEmployeeProjects(open ? form.employee_email : "");
  const last = isEdit || step === "Details";
  const employee = <InternalEmployeeSelect label={COPY.name} required value={form.employee_email} onChange={(employee_email) => set({ employee_email })} />;
  const project = <SelectField label={COPY.project} required value={form.project_code} placeholder={COPY.selectProject} options={projects.map(({ code, name }) => ({ value: code, label: name }))} onChange={(project_code) => set({ project_code })} />;

  return (
    <WtFormDialog
      open={open}
      title={isEdit ? COPY.editTitle : COPY.createTitle}
      description={isEdit ? COPY.editDescription : `${COPY.stepOf(stepIndex + 1, ALLOCATE_STEPS.length)}. ${COPY.stepDescription[step]}`}
      onClose={onClose}
      onSubmit={state.goOn}
      submitLabel={isEdit ? UI_COPY.saveChanges : last ? COPY.submit : COPY.next}
      secondaryAction={!isEdit && step !== "Employee" ? { label: COPY.back, onClick: state.goBack, disabled: saving } : undefined}
      loading={saving}
      maxWidthClass="max-w-3xl"
    >
      {isEdit ? null : <AllocateSteps steps={ALLOCATE_STEPS} current={stepIndex} />}
      <div className="space-y-4">
        {last ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {isEdit ? <>{employee}{project}</> : null}
            <AllocationDetailsFields state={state} enabled={enabled} />
          </div>
        ) : step === "Employee" ? employee : project}
        {last ? <AllocationEffect allocations={person.allocations} form={form} ownPercent={state.ownPercent} /> : null}
        <EmployeeCurrentAllocations person={person} />
      </div>
    </WtFormDialog>
  );
}
