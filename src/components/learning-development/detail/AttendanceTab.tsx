"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState } from "react";

import { TabPane } from "@/components/learning-development/detail/TabPane";
import { EnrollmentStatusBadge } from "@/components/learning-development/EnrollmentStatusBadge";
import { TraineeAttendanceAnalytics } from "@/components/learning-development/TraineeAttendanceAnalytics";
import { SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { useTrainingAttendance, type AttendanceStatus } from "@/hooks/learning/useTrainingAttendance";
import { notifyError } from "@/lib/notify";
import { cn } from "@/lib/utils";

const CHOICES: { value: AttendanceStatus; label: string; on: string }[] = [
  { value: "PRESENT", label: "Present", on: "border-wt-success-line bg-wt-success-soft text-wt-success hover:bg-wt-success-soft hover:text-wt-success" },
  { value: "ABSENT", label: "Absent", on: "border-wt-danger-line bg-wt-danger-soft text-wt-danger hover:bg-wt-danger-soft hover:text-wt-danger" },
];

function AttendanceToggle({ name, value, onChange }: { name: string; value: AttendanceStatus; onChange: (value: AttendanceStatus) => void }) {
  return (
    <div role="group" aria-label={`Attendance of ${name}`} className="inline-flex gap-1">
      {CHOICES.map((choice) => (
        <Button key={choice.value} type="button" variant="outline" size="sm" aria-pressed={value === choice.value} onClick={() => onChange(choice.value)} className={cn(value === choice.value ? choice.on : "text-wt-text-muted")}>{choice.label}</Button>
      ))}
    </div>
  );
}

export function AttendanceTab({ trainingId }: { trainingId: string }) {
  const { sessionId, setSessionId, attendanceByUser, setAttendanceByUser, sessionsQ, traineesQ, traineeRows, saveMut } = useTrainingAttendance(trainingId);
  const [viewEmployeeId, setViewEmployeeId] = useState(""); // whose attendance the second pane shows
  const sessions = sessionsQ.data ?? [];
  const hint = !sessionId ? (sessions.length || sessionsQ.isLoading ? "Choose a session to mark attendance." : "Add a session first, in the Sessions tab.") : traineeRows.length === 0 ? "No trainees yet. Add them in the Trainees tab." : null;

  return (
    <div className="space-y-4">
      <TabPane
        title="Attendance"
        query={traineesQ}
        action={
          <Button type="button" disabled={saveMut.isPending || !sessionId || !traineeRows.length} onClick={() => saveMut.mutate(undefined, { onError: (e) => notifyError(e instanceof Error ? e.message : String(e)) })}>
            {saveMut.isPending ? "Saving…" : "Save attendance"}
          </Button>
        }
      >
        <div className="border-b border-wt-border px-4 py-3">
          <SelectField
            label="Session"
            required
            className="w-full sm:w-80"
            value={sessionId}
            onChange={setSessionId}
            placeholder="Select session"
            options={sessions.map((s) => {
              const sid = String(s.id ?? "").trim();
              const date = String(s.session_date ?? "").trim();
              return { value: sid, label: date ? `${date} (session ${sid})` : sid };
            })}
          />
        </div>
        {hint ? (
          <p className="px-4 py-3 text-sm text-wt-text-muted">{hint}</p>
        ) : (
          <table aria-label="Trainee attendance" className="wt-stack-table w-full text-sm">
            <thead>
              <tr className="border-b border-wt-border">
                {["Trainee", "Status", "Attendance"].map((heading) => <th key={heading} scope="col" className="px-4 py-2 text-left">{heading}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-wt-border">
              {traineeRows.map((row) => (
                <tr key={row.key}>
                  <td data-wide className="px-4 py-2 font-medium text-wt-text"><WithFace name={row.name} who={personKey({ userId: row.userId })}>{row.name}</WithFace></td>
                  <td data-label="Status" className="px-4 py-2"><EnrollmentStatusBadge status={row.enrollmentStatus} /></td>
                  <td data-label="Attendance" className="px-4 py-2"><AttendanceToggle name={row.name} value={attendanceByUser[row.userId] ?? "PRESENT"} onChange={(v) => setAttendanceByUser((prev) => ({ ...prev, [row.userId]: v }))} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TabPane>

      <TabPane title="One person's attendance">
        <div className="border-b border-wt-border px-4 py-3">
          <SelectField label="Trainee" className="w-full sm:w-80" value={viewEmployeeId} onChange={setViewEmployeeId} disabled={!traineeRows.length} placeholder="Select a trainee" options={traineeRows.map((row) => ({ value: row.userId, label: row.name }))} />
        </div>
        <TraineeAttendanceAnalytics trainingId={trainingId} employeeUserId={viewEmployeeId} traineeRows={traineeRows} sessions={sessions} />
      </TabPane>
    </div>
  );
}
