"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { StoredDocumentLink } from "@/components/dashboard/ui/StoredDocumentLink";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { DataTable, FileField, InputField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { TRAINING_DETAIL_COPY } from "@/constants/learning";
import { useTrainingAssessments } from "@/hooks/learning/useLearningTrainings";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import { createEmptyAssessmentForm } from "@/utils/learningFormState";
import { TITLE_SORT_OPTIONS } from "@/utils/listSort";

const COPY = TRAINING_DETAIL_COPY.assessments;

export function AssessmentsTab({ trainingId: tid, canManage }: { trainingId: string; canManage: boolean }) {
  const qc = useQueryClient();
  const assessmentsQ = useTrainingAssessments(tid, true);
  // The open form, its draft and the chosen file.
  const [adding, setAdding] = useState(false);
  const [assessmentForm, setAssessmentForm] = useState(createEmptyAssessmentForm);
  const [assessmentFile, setAssessmentFile] = useState<File | null>(null);
  const close = () => { setAdding(false); setAssessmentFile(null); };
  const set = (patch: Partial<typeof assessmentForm>) => setAssessmentForm((current) => ({ ...current, ...patch }));

  const uploadAssessmentMut = useMutation({
    mutationFn: async () => {
      if (!assessmentFile) throw new Error("Choose a PDF.");
      await hrmsService.uploadAssessment(tid, {
        name: assessmentForm.name.trim(),
        description: assessmentForm.description.trim() || undefined,
        weight_percent: Number(assessmentForm.weight_percent || "0"),
        assessmentFile,
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["learning", "assessments", tid] });
      setAssessmentForm(createEmptyAssessmentForm());
      close();
    },
  });

  return (
    <TabPane title="Assessments" query={assessmentsQ} action={canManage ? <Button type="button" onClick={() => setAdding(true)}><Upload aria-hidden />{COPY.add}</Button> : null}>
      <DataTable columns={["name", "description", "file_url", "weight_percent"]} rows={(assessmentsQ.data ?? []).map((row) => ({ ...row, file_url: <StoredDocumentLink value={row.file_url} /> }))} emptyLabel={COPY.empty} sortOptions={TITLE_SORT_OPTIONS} />
      <WtFormDialog
        open={adding}
        title={COPY.add}
        onClose={close}
        submitLabel={COPY.upload}
        submitDisabled={!assessmentFile}
        loading={uploadAssessmentMut.isPending}
        maxWidthClass="max-w-lg"
        onSubmit={() => uploadAssessmentMut.mutate(undefined, { onError: (e) => notifyError(e instanceof Error ? e.message : String(e)) })}
      >
        <div className="space-y-4">
          <InputField label="Name" required value={assessmentForm.name} onChange={(v) => set({ name: v })} />
          <InputField label="Weight %" value={assessmentForm.weight_percent} onChange={(v) => set({ weight_percent: v })} />
          <InputField label="Description" value={assessmentForm.description} onChange={(v) => set({ description: v })} />
          <FileField label="Assessment PDF" required accept=".pdf,application/pdf" onPick={setAssessmentFile} />
        </div>
      </WtFormDialog>
    </TabPane>
  );
}
