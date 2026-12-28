"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { StoredDocumentLink } from "@/components/dashboard/ui/StoredDocumentLink";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { MaterialVisibilityBadge } from "@/components/learning-development/MaterialVisibilityBadge";
import { DataTable, FileField, InputField, SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { TRAINING_DETAIL_COPY } from "@/constants/learning";
import { useTrainingMaterials } from "@/hooks/learning/useLearningTrainings";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import { isMaterialVisibility, MATERIAL_VISIBILITY_OPTIONS } from "@/utils/learning/materialVisibility";
import { createEmptyMaterialForm } from "@/utils/learningFormState";
import { TITLE_SORT_OPTIONS } from "@/utils/listSort";

const COPY = TRAINING_DETAIL_COPY.materials;

export function MaterialsTab({ trainingId: tid, canManage }: { trainingId: string; canManage: boolean }) {
  const qc = useQueryClient();
  const materialsQ = useTrainingMaterials(tid, true);
  // The open form, its draft and the chosen file.
  const [adding, setAdding] = useState(false);
  const [materialForm, setMaterialForm] = useState(createEmptyMaterialForm);
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const close = () => { setAdding(false); setMaterialFile(null); };

  const uploadMaterialMut = useMutation({
    mutationFn: async () => {
      if (!materialFile) throw new Error("Choose a PDF.");
      if (!materialForm.visibility) throw new Error("Please select visibility.");
      await hrmsService.uploadTrainingMaterial(tid, {
        title: materialForm.title.trim(),
        visibility: materialForm.visibility,
        materialFile,
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["learning", "materials", tid] });
      setMaterialForm(createEmptyMaterialForm());
      close();
    },
  });

  const materialDisplayRows = useMemo(
    () =>
      (materialsQ.data ?? []).map((row) => ({
        ...row,
        material_url: <StoredDocumentLink value={row.material_url} />,
        visibility: <MaterialVisibilityBadge value={row.visibility} />,
      })),
    [materialsQ.data]
  );

  return (
    <TabPane title="Materials" query={materialsQ} action={canManage ? <Button type="button" onClick={() => setAdding(true)}><Upload aria-hidden />{COPY.add}</Button> : null}>
      <DataTable columns={["title", "material_url", "visibility"]} rows={materialDisplayRows} emptyLabel={COPY.empty} sortOptions={TITLE_SORT_OPTIONS} />
      <WtFormDialog
        open={adding}
        title={COPY.add}
        onClose={close}
        submitLabel={COPY.upload}
        submitDisabled={!materialFile}
        loading={uploadMaterialMut.isPending}
        maxWidthClass="max-w-lg"
        onSubmit={() => uploadMaterialMut.mutate(undefined, { onError: (e) => notifyError(e instanceof Error ? e.message : String(e)) })}
      >
        <div className="space-y-4">
          <InputField label="Title" required value={materialForm.title} onChange={(v) => setMaterialForm((p) => ({ ...p, title: v }))} />
          <SelectField label="Who can see it" placeholder="Select visibility" required value={materialForm.visibility} options={MATERIAL_VISIBILITY_OPTIONS.map(({ value, label }) => ({ value, label }))} onChange={(v) => setMaterialForm((p) => ({ ...p, visibility: isMaterialVisibility(v) ? v : "" }))} />
          <FileField label="PDF" required accept=".pdf,application/pdf" onPick={setMaterialFile} />
        </div>
      </WtFormDialog>
    </TabPane>
  );
}
