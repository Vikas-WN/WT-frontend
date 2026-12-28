"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useTrainingParticipants, useTrainingSessions } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import { traineeTableRowsFromParticipants } from "@/utils/learning/participants";
import { resolveLearningTrainerUserId } from "@/utils/learning/resolveTrainerUserId";

export type AttendanceStatus = "PRESENT" | "ABSENT";

/** Marking who came to one session: the chosen session, the marks so far, and saving them. */
export function useTrainingAttendance(trainingId: string) {
  // The chosen session, and the marks not saved yet.
  const [sessionId, setSessionId] = useState("");
  const [attendanceByUser, setAttendanceByUser] = useState<Record<string, AttendanceStatus>>({});

  const sessionsQ = useTrainingSessions(trainingId, Boolean(trainingId));
  const traineesQ = useTrainingParticipants(trainingId, Boolean(trainingId));

  const attendanceQ = useQuery({
    queryKey: ["learning", "attendance", trainingId, sessionId],
    enabled: Boolean(trainingId && sessionId.trim()),
    queryFn: async () => {
      const res = await hrmsService.getAttendance(trainingId, sessionId);
      return toPagedRows(res.data ?? res);
    },
  });

  const traineeRows = useMemo(
    () => traineeTableRowsFromParticipants(traineesQ.data ?? []),
    [traineesQ.data]
  );

  // Start from the saved marks whenever another session or list of trainees arrives. Nobody marked yet counts as present.
  useEffect(() => {
    if (!trainingId || !sessionId) {
      setAttendanceByUser({});
      return;
    }
    const saved = attendanceQ.data ?? [];
    const next: Record<string, AttendanceStatus> = {};
    for (const row of traineeRows) {
      const match = saved.find(
        (a) =>
          String(a.user_id ?? a.userId ?? "").trim() === row.userId ||
          String(a.user_id ?? a.userId ?? "").trim() === String(Number(row.userId))
      );
      const status = String(match?.attendance_status ?? match?.attendanceStatus ?? "PRESENT").toUpperCase();
      next[row.userId] = status === "ABSENT" ? "ABSENT" : "PRESENT";
    }
    setAttendanceByUser(next);
  }, [traineeRows, attendanceQ.data, trainingId, sessionId]);

  const qc = useQueryClient();

  const saveMut = useMutation({
    mutationFn: async () => {
      if (!trainingId || !sessionId) throw new Error("Select training and session.");
      if (!traineeRows.length) throw new Error("No trainees enrolled for this training.");
      for (const row of traineeRows) {
        const status = attendanceByUser[row.userId] ?? "PRESENT";
        const uid = await resolveLearningTrainerUserId(row.userId);
        await hrmsService.markAttendance(trainingId, sessionId, {
          user_id: uid,
          attendance_status: status,
        });
      }
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["learning", "attendance", trainingId] });
    },
  });

  return { sessionId, setSessionId, attendanceByUser, setAttendanceByUser, sessionsQ, traineesQ, attendanceQ, traineeRows, saveMut };
}
