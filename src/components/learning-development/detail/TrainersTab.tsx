"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { AssignedTrainersList } from "@/components/learning-development/AssignedTrainersList";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { TRAINING_DETAIL_COPY } from "@/constants/learning";
import { useLearningTrainerDirectory } from "@/hooks/learning/useLearningTrainerDirectory";
import { useTrainingTrainers } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";
import { resolveLearningTrainerUserId } from "@/utils/learning/resolveTrainerUserId";

const COPY = TRAINING_DETAIL_COPY.trainers;

export function TrainersTab({ trainingId: tid }: { trainingId: string }) {
  const qc = useQueryClient();
  const { runAction } = useDashboardAction();
  const trainersQ = useTrainingTrainers(tid, true);
  const directoryQ = useLearningTrainerDirectory(true);
  // The person picked to assign, and the one being removed.
  const [trainerPick, setTrainerPick] = useState("");
  const [removingTrainerId, setRemovingTrainerId] = useState<string | null>(null);

  const assignedTrainerUserIds = useMemo(() => {
    const ids = new Set<string>();
    for (const r of trainersQ.data ?? []) {
      const u = String(
        r.trainer_user_id ?? r.trainerUserId ?? r.user_id ?? r.userId ?? ""
      ).trim();
      if (u && Number(u) > 0) ids.add(u);
    }
    return ids;
  }, [trainersQ.data]);

  const trainerOptions = useMemo(
    () => (directoryQ.data ?? []).filter((o) => !assignedTrainerUserIds.has(o.id)),
    [directoryQ.data, assignedTrainerUserIds]
  );

  const assignTrainer = () =>
    void runAction("Assign trainer", async () => {
      const idNum = await resolveLearningTrainerUserId(trainerPick);
      await hrmsService.assignTrainers(tid, [idNum]);
      setTrainerPick("");
      await qc.invalidateQueries({ queryKey: ["learning", "trainers", tid] });
      await qc.invalidateQueries({ queryKey: ["learning", "training", tid] });
    });

  const removeTrainerById = (trainerUserId: string) =>
    void runAction("Remove trainer", async () => {
      setRemovingTrainerId(trainerUserId);
      try {
        const idNum = await resolveLearningTrainerUserId(trainerUserId);
        await hrmsService.removeTrainer(tid, String(idNum));
        await qc.invalidateQueries({ queryKey: ["learning", "trainers", tid] });
        await qc.invalidateQueries({ queryKey: ["learning", "training", tid] });
      } finally {
        setRemovingTrainerId(null);
      }
    });

  return (
    <TabPane title="Trainers" query={trainersQ}>
      <div className="flex flex-wrap items-end gap-2 border-b border-wt-border px-4 py-3">
        <SelectField label={COPY.label} required className="w-full sm:w-80" value={trainerPick} onChange={setTrainerPick} placeholder="Select trainer" options={trainerOptions.map((o) => ({ value: o.id, label: o.label }))} />
        <Button type="button" disabled={!trainerPick} onClick={assignTrainer}>{COPY.assign}</Button>
      </div>
      <AssignedTrainersList rows={trainersQ.data ?? []} canManage removingUserId={removingTrainerId} onRemove={removeTrainerById} />
    </TabPane>
  );
}
