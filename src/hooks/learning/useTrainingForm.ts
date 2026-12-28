"use client";

import { useState } from "react";

import { isAudienceComplete } from "@/components/audience/AudiencePicker";
import { TRAINING_AUDIENCE_COPY, describeAudience } from "@/constants/audience";
import { useAudienceOptions } from "@/hooks/announcements/useAnnouncements";
import { useLearningTrainerDirectory } from "@/hooks/learning/useLearningTrainerDirectory";
import { useCreateTraining, useUpdateTraining } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";
import { EMPTY_AUDIENCE, type AudienceSpec } from "@/types/audience";
import { normalizeToApiDate } from "@/utils/apiDate";
import { resolveLearningTrainerUserId } from "@/utils/learning/resolveTrainerUserId";
import { trainingDurationDaysFromRange } from "@/utils/learning/trainingDates";
import { createEmptyTrainingForm, type TrainingFormState } from "@/utils/learningFormState";

function formFromRow(row: Record<string, unknown>): TrainingFormState {
  return {
    name: String(row.name ?? "").trim(),
    category: String(row.category ?? "TECHNICAL").trim(),
    type: String(row.type ?? "OPTIONAL").trim(),
    description: String(row.description ?? "").trim(),
    start_date: normalizeToApiDate(String(row.start_date ?? row.training_start ?? "")),
    end_date: normalizeToApiDate(String(row.end_date ?? row.training_end ?? "")),
    status: String(row.status ?? "DRAFT").trim(),
    is_mandatory: Boolean(row.is_mandatory),
    completion_deadline: row.completion_deadline ? normalizeToApiDate(String(row.completion_deadline)) : "",
  };
}

/** Creating or editing one training: the draft, its checks, and saving it with its trainer and audience. */
export function useTrainingForm(row: Record<string, unknown> | null, onSaved: () => void) {
  const editingId = row ? String(row.id ?? "").trim() : null;
  // The draft; the form is mounted afresh for each training.
  const [form, setForm] = useState(() => (row ? formFromRow(row) : createEmptyTrainingForm()));
  const [createTrainerId, setCreateTrainerId] = useState("");
  // Who the new training is for. Off: create it now and add people later from Trainees.
  const [assignNow, setAssignNow] = useState(true);
  const [audience, setAudience] = useState<AudienceSpec>(EMPTY_AUDIENCE);
  const { data: trainerOptions = [] } = useLearningTrainerDirectory();
  const audienceOptions = useAudienceOptions(!editingId);
  const audienceSummary = describeAudience(audience.scope, {
    departments: audience.departments.length,
    projects: audience.project_ids.length,
    users: audience.user_ids.length,
  });
  const createMut = useCreateTraining();
  const updateMut = useUpdateTraining(editingId ?? undefined);

  async function submitForm() {
    const sd = form.start_date.trim();
    const ed = form.end_date.trim();
    if (!sd || !ed) throw new Error("Start and end dates are required.");
    if (!form.category) throw new Error("Please select category.");
    if (!form.type) throw new Error("Please select type.");
    if (!form.status) throw new Error("Please select status.");
    const duration_days = trainingDurationDaysFromRange(sd, ed);
    if (Number.isNaN(duration_days)) throw new Error("End date must be on or after start date.");
    const payload = {
      name: form.name.trim() || undefined,
      category: form.category,
      type: form.type,
      description: form.description.trim() || null,
      duration_days,
      start_date: sd,
      end_date: ed,
      status: form.status,
      is_mandatory: form.is_mandatory,
      completion_deadline: form.completion_deadline.trim() || null,
    };
    if (editingId) {
      await updateMut.mutateAsync(payload);
    } else {
      const name = form.name.trim();
      if (!name) throw new Error("Training name is required.");
      if (assignNow && !isAudienceComplete(audience)) {
        throw new Error(TRAINING_AUDIENCE_COPY.incomplete);
      }
      const res = await createMut.mutateAsync({
        ...payload,
        name,
        ...(assignNow ? { audience } : {}),
      });
      const created = ((res as { data?: unknown }).data ?? res) as Record<string, unknown> | null;
      const createdTrainingId = String(created?.id ?? "").trim();
      if (createdTrainingId && createTrainerId.trim()) {
        const idNum = await resolveLearningTrainerUserId(createTrainerId);
        await hrmsService.assignTrainers(createdTrainingId, [idNum]);
      }
    }
    onSaved();
  }

  return {
    editingId, form, setForm, createTrainerId, setCreateTrainerId, assignNow, setAssignNow, audience, setAudience,
    trainerOptions, audienceOptions, audienceSummary, submitForm,
    saving: createMut.isPending || updateMut.isPending,
  };
}
