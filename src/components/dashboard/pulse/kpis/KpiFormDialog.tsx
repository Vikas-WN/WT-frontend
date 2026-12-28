"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ActiveField } from "@/components/dashboard/pulse/shared/ActiveField";
import { InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { DesignationCombobox } from "@/components/employee-onboarding/DesignationCombobox";
import type { KpiEditor } from "@/hooks/pulse/useKpiEditor";
import type { KpiSetsState } from "@/hooks/pulse/useKpiSets";

/** Add one KPI, or change everything about it. */
export function KpiFormDialog({ editor, sets }: { editor: KpiEditor; sets: KpiSetsState }) {
  const { dialog, form, setForm } = editor;
  const formBandId = form.bandId ? Number(form.bandId) : 0;
  return (
    <WtFormDialog
      open={dialog != null}
      title={dialog?.row ? "Edit KPI" : "Add KPI"}
      onClose={editor.closeDialog}
      onSubmit={() => void editor.submit()}
      submitLabel={dialog?.row ? "Save changes" : "Add KPI"}
      loading={editor.saving}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
            label="Band"
            value={form.bandId}
            onChange={(v) => setForm((f) => ({ ...f, bandId: v, designation: "" }))}
            options={sets.bandOptions}
            placeholder="Select band"
            required
          />
          <SelectField
            label="Department"
            value={form.department}
            onChange={(v) => setForm((f) => ({ ...f, department: v, designation: "" }))}
            options={sets.departmentOptions}
            placeholder="Select department"
            required
          />
        </div>
        <DesignationCombobox
          bandId={formBandId}
          department={form.department}
          value={form.designation}
          onChange={(v) => setForm((f) => ({ ...f, designation: v }))}
          disabled={!formBandId || !form.department}
          canCreate
          required
        />
        <InputField
          label="KPI name"
          value={form.kpiName}
          onChange={(v) => setForm((f) => ({ ...f, kpiName: v }))}
          required
          placeholder="For example: Code Quality"
        />
        <InputField
          label="Parameter"
          value={form.parameter}
          onChange={(v) => setForm((f) => ({ ...f, parameter: v }))}
          placeholder="For example: Technical Excellence"
          description="The group this KPI rolls up to. A parameter's weight is the sum of its KPIs' weights."
        />
        <TextAreaField
          label="Evaluation criteria"
          value={form.evaluationCriteria}
          onChange={(v) => setForm((f) => ({ ...f, evaluationCriteria: v }))}
          placeholder="What meeting this KPI looks like (optional)"
          rows={3}
        />
        <InputField
          label="Weightage (%)"
          value={form.weightage}
          onChange={(v) => setForm((f) => ({ ...f, weightage: v }))}
          type="number"
          required
          description="This KPI's share of the total: greater than 0, up to 100."
        />
        <ActiveField checked={form.active} onChange={(active) => setForm((f) => ({ ...f, active }))} hint="Inactive KPIs aren't rated and don't count toward the set's 100%." />
        {editor.formError ? (
          <p className="text-sm text-wt-danger" role="alert">
            {editor.formError}
          </p>
        ) : null}
      </div>
    </WtFormDialog>
  );
}
