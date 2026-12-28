"use client";

import { AudiencePicker } from "@/components/audience/AudiencePicker";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { InputField, SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AUDIENCE_COPY, TRAINING_AUDIENCE_COPY } from "@/constants/audience";
import { TRAINING_CATEGORIES, TRAINING_STATUSES, TRAINING_TYPES } from "@/constants/learning";
import { useTrainingForm } from "@/hooks/learning/useTrainingForm";
import { notifyError } from "@/lib/notify";

/** Create a training (and say who it is for), or edit one. */
export function TrainingFormPanel({ row, onClose, onSaved }: { row: Record<string, unknown> | null; onClose: () => void; onSaved: () => void }) {
  const {
    editingId, form, setForm, createTrainerId, setCreateTrainerId, assignNow, setAssignNow, audience, setAudience,
    trainerOptions, audienceOptions, audienceSummary, submitForm, saving,
  } = useTrainingForm(row, onSaved);
  const submitLabel = editingId
    ? "Save"
    : saving
      ? TRAINING_AUDIENCE_COPY.creating
      : assignNow
        ? TRAINING_AUDIENCE_COPY.createAndAssign(audienceSummary)
        : TRAINING_AUDIENCE_COPY.create;
  return (
    <SidePanel
      open
      onClose={onClose}
      title={editingId ? "Edit training" : "New training"}
      width="lg"
      footer={
        <>
          <Button type="button" disabled={saving} onClick={() => submitForm().catch((e) => notifyError(e instanceof Error ? e.message : "Unable to save"))}>{submitLabel}</Button>
          <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
        </>
      }
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <InputField label="Name" required value={form.name} onChange={(v) => setForm((p) => ({ ...p, name: v }))} />
        <SelectField
          label="Category"
          placeholder="Select category"
          required
          value={form.category}
          options={TRAINING_CATEGORIES}
          onChange={(v) => setForm((p) => ({ ...p, category: v }))}
        />
        <SelectField
          label="Type"
          placeholder="Select type"
          required
          value={form.type}
          options={TRAINING_TYPES}
          onChange={(v) =>
            setForm((p) => ({ ...p, type: v, is_mandatory: v === "MANDATORY" ? true : p.is_mandatory }))
          }
        />
        <SelectField
          label="Status"
          placeholder="Select status"
          required
          value={form.status}
          options={[...TRAINING_STATUSES]}
          onChange={(v) => setForm((p) => ({ ...p, status: v }))}
        />
        <InputField
          label="Start date"
          type="date"
          required
          value={form.start_date}
          onChange={(v) => setForm((p) => ({ ...p, start_date: v }))}
        />
        <InputField
          label="End date"
          type="date"
          required
          value={form.end_date}
          onChange={(v) => setForm((p) => ({ ...p, end_date: v }))}
        />
        <label className="flex items-center gap-2 text-sm text-wt-text">
          <Checkbox
            checked={form.is_mandatory}
            onCheckedChange={(v) => setForm((p) => ({ ...p, is_mandatory: Boolean(v) }))}
          />
          Mandatory: tracked for compliance, with a completion deadline
        </label>
        {form.is_mandatory ? (
          <InputField
            label="Completion deadline"
            type="date"
            value={form.completion_deadline}
            onChange={(v) => setForm((p) => ({ ...p, completion_deadline: v }))}
            description="The person and their manager are reminded when it is due within 3 days or overdue."
          />
        ) : null}
        <div className="sm:col-span-2">
          <InputField
            label="Description"
            value={form.description}
            onChange={(v) => setForm((p) => ({ ...p, description: v }))}
          />
        </div>
        {!editingId ? (
          <div className="sm:col-span-2">
            <SelectField
              label="Trainer (optional)"
              value={createTrainerId}
              onChange={setCreateTrainerId}
              placeholder="Select trainer"
              options={trainerOptions.map((t) => ({ value: t.id, label: t.label }))}
            />
          </div>
        ) : null}
        {!editingId ? (
          <div role="group" aria-labelledby="training-audience" className="space-y-3 border-t border-wt-border pt-4 sm:col-span-2">
            <h3 id="training-audience" className="text-sm font-semibold text-wt-text">{TRAINING_AUDIENCE_COPY.heading}</h3>
            <label className="flex items-center gap-2 text-sm text-wt-text">
              <Checkbox checked={assignNow} onCheckedChange={(v) => setAssignNow(Boolean(v))} />
              {TRAINING_AUDIENCE_COPY.assignNow}
            </label>
            {!assignNow ? (
              <p className="text-sm text-wt-text-muted">{TRAINING_AUDIENCE_COPY.assignLater}</p>
            ) : audienceOptions.isLoading ? (
              <p className="text-sm text-wt-text-muted">{AUDIENCE_COPY.loading}</p>
            ) : audienceOptions.data ? (
              <AudiencePicker options={audienceOptions.data} value={audience} onChange={setAudience} />
            ) : (
              <p className="text-sm text-wt-danger">{AUDIENCE_COPY.error}</p>
            )}
          </div>
        ) : null}
      </div>
    </SidePanel>
  );
}
