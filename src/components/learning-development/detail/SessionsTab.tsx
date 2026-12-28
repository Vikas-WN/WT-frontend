"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { DataTable, InputField, SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { SESSION_MODES, TRAINING_DETAIL_COPY } from "@/constants/learning";
import { useTrainingSessions } from "@/hooks/learning/useLearningTrainings";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import { createEmptySessionForm } from "@/utils/learningFormState";
import { SESSION_SORT_OPTIONS } from "@/utils/listSort";
import { formatUiStatusLabel } from "@/utils/statusLabel";

const COPY = TRAINING_DETAIL_COPY.sessions;

const hhmm = (value: unknown) => (typeof value === "string" ? value.slice(0, 5) : value);

export function SessionsTab({ trainingId: tid }: { trainingId: string }) {
  const qc = useQueryClient();
  const sessionsQ = useTrainingSessions(tid, true);
  // The open form and its draft; the draft stays when the form is closed.
  const [adding, setAdding] = useState(false);
  const [sessionForm, setSessionForm] = useState(createEmptySessionForm);
  const sessionMut = useMutation({
    mutationFn: () => {
      if (!sessionForm.mode) throw new Error("Please select mode.");
      return hrmsService.createTrainingSession(tid, {
        ...sessionForm,
        venue: sessionForm.venue.trim() || null,
        meeting_link: sessionForm.meeting_link.trim() || null,
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["learning", "sessions", tid] });
      setSessionForm(createEmptySessionForm());
      setAdding(false);
    },
  });

  const set = (patch: Partial<typeof sessionForm>) => setSessionForm((current) => ({ ...current, ...patch }));

  // Times without seconds and the mode in words.
  const rows = (sessionsQ.data ?? []).map((row) => ({ ...row, start_time: hhmm(row.start_time), end_time: hhmm(row.end_time), mode: row.mode ? formatUiStatusLabel(String(row.mode)) : row.mode }));

  return (
    <TabPane title="Sessions" query={sessionsQ} action={<Button type="button" onClick={() => setAdding(true)}><Plus aria-hidden />{COPY.add}</Button>}>
      <DataTable columns={["session_date", "start_time", "end_time", "mode", "venue", "meeting_link"]} rows={rows} emptyLabel={COPY.empty} sortOptions={SESSION_SORT_OPTIONS} />
      <WtFormDialog
        open={adding}
        title={COPY.add}
        onClose={() => setAdding(false)}
        submitLabel={COPY.create}
        loading={sessionMut.isPending}
        onSubmit={() => sessionMut.mutate(undefined, { onError: (e) => notifyError(e instanceof Error ? e.message : "Couldn't create the session.") })}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField label="Session date" type="date" required value={sessionForm.session_date} onChange={(v) => set({ session_date: v })} />
          <SelectField label="Mode" placeholder="Select mode" required value={sessionForm.mode} options={SESSION_MODES} onChange={(v) => set({ mode: v })} />
          <InputField label="Start time" type="time" value={sessionForm.start_time} onChange={(v) => set({ start_time: v })} />
          <InputField label="End time" type="time" value={sessionForm.end_time} onChange={(v) => set({ end_time: v })} />
          <InputField label="Venue" value={sessionForm.venue} onChange={(v) => set({ venue: v })} />
          <InputField label="Meeting link" value={sessionForm.meeting_link} onChange={(v) => set({ meeting_link: v })} />
        </div>
      </WtFormDialog>
    </TabPane>
  );
}
