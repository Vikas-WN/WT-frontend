"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { TRAINING_STATUSES } from "@/constants/learning";
import { useUpdateTraining } from "@/hooks/learning/useLearningTrainings";
import { notifyError } from "@/lib/notify";
import { formatUiStatusLabel } from "@/utils/statusLabel";

/** HR moves a training to another status: pick it, then apply. */
export function TrainingStatusControl({ trainingId, currentStatus }: { trainingId: string; currentStatus: string }) {
  // The status picked in the dialog; null while it is closed.
  const [draft, setDraft] = useState<string | null>(null);
  const updateMut = useUpdateTraining(trainingId);
  const apply = () =>
    updateMut.mutate({ status: draft }, { onSuccess: () => setDraft(null), onError: (e) => notifyError(e instanceof Error ? e.message : "Unable to update status") });

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setDraft(currentStatus)}>Change status</Button>
      <WtFormDialog open={draft !== null} title="Change status" onClose={() => setDraft(null)} onSubmit={apply} submitLabel="Apply" loading={updateMut.isPending} submitDisabled={!draft || draft === currentStatus} maxWidthClass="max-w-md">
        <SelectField label="Training status" value={draft ?? ""} onChange={setDraft} options={TRAINING_STATUSES.map((value) => ({ value, label: formatUiStatusLabel(value) }))} />
      </WtFormDialog>
    </>
  );
}
