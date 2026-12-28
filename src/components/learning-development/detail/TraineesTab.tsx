"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { TrainingAudienceAdder } from "@/components/learning-development/TrainingAudienceAdder";
import { TrainingParticipantsList } from "@/components/learning-development/TrainingParticipantsList";
import { Button } from "@/components/ui/button";
import { TRAINING_DETAIL_COPY } from "@/constants/learning";
import { useTrainingParticipants } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";

const COPY = TRAINING_DETAIL_COPY.trainees;

export function TraineesTab({ trainingId: tid }: { trainingId: string }) {
  const qc = useQueryClient();
  const { runAction } = useDashboardAction();
  const participantsQ = useTrainingParticipants(tid, true);
  const [adding, setAdding] = useState(false); // the "Add trainees" panel
  const [updatingParticipantId, setUpdatingParticipantId] = useState<string | null>(null); // the row being saved

  const updateParticipantStatus = (userId: string, status: "COMPLETED" | "WITHDRAWN") =>
    void runAction("Update trainee status", async () => {
      setUpdatingParticipantId(userId);
      try {
        await hrmsService.updateTrainingParticipantStatus(tid, userId, status);
        await qc.invalidateQueries({ queryKey: ["learning", "participants", tid] });
      } finally {
        setUpdatingParticipantId(null);
      }
    });

  return (
    <TabPane title="Trainees" query={participantsQ} action={<Button type="button" onClick={() => setAdding(true)}><Plus aria-hidden />{COPY.add}</Button>}>
      <TrainingParticipantsList
        rows={participantsQ.data ?? []}
        canManage
        updatingUserId={updatingParticipantId}
        onMarkCompleted={(userId) => updateParticipantStatus(userId, "COMPLETED")}
        onMarkWithdrawn={(userId) => updateParticipantStatus(userId, "WITHDRAWN")}
      />
      <TrainingAudienceAdder open={adding} onClose={() => setAdding(false)} trainingId={tid} currentCount={participantsQ.data?.length ?? 0} />
    </TabPane>
  );
}
