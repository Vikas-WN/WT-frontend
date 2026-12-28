"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { EnrollmentStatusBadge } from "@/components/learning-development/EnrollmentStatusBadge";
import { Button } from "@/components/ui/button";
import { TRAINING_DETAIL_COPY } from "@/constants/learning";
import { participantRowDisplayLabel, participantRowUserId, traineeTableRowsFromParticipants } from "@/utils/learning/participants";

interface TrainingParticipantsListProps {
  rows: Array<Record<string, unknown>>;
  loading?: boolean;
  canManage?: boolean;
  updatingUserId?: string | null;
  onMarkCompleted?: (userId: string) => void;
  onMarkWithdrawn?: (userId: string) => void;
}

export function TrainingParticipantsList({ rows, loading, canManage, updatingUserId, onMarkCompleted, onMarkWithdrawn }: TrainingParticipantsListProps) {
  const participants = traineeTableRowsFromParticipants(rows);
  if (loading) return <p className="px-4 py-3 text-sm text-wt-text-muted">Loading trainees…</p>;
  if (!participants.length) return <EmptyState title={TRAINING_DETAIL_COPY.trainees.empty} description={TRAINING_DETAIL_COPY.trainees.emptyHint} />;
  return (
    <ul className="divide-y divide-wt-border">
      {participants.map(({ key, name, userId, enrollmentStatus }) => {
        const rawStatus = enrollmentStatus.trim();
        const status = (rawStatus === "—" || !rawStatus ? "ENROLLED" : rawStatus).toUpperCase();
        const isUpdating = updatingUserId === userId;
        return (
          <li key={key} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
              <p className="text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{name}</p>
              <EnrollmentStatusBadge status={status} />
            </div>
            {canManage ? (
              <div className="flex shrink-0 items-center gap-1.5">
                {status !== "COMPLETED" && onMarkCompleted ? <Button type="button" variant="outline" size="sm" disabled={isUpdating} aria-label={`Mark ${name} completed`} onClick={() => onMarkCompleted(userId)}>Complete</Button> : null}
                {status !== "WITHDRAWN" && onMarkWithdrawn ? <Button type="button" variant="ghost" size="sm" disabled={isUpdating} aria-label={`Withdraw ${name}`} onClick={() => onMarkWithdrawn(userId)}>Withdraw</Button> : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** Fallback label helper when only raw API rows are available. */
export function participantListLabel(row: Record<string, unknown>): string {
  const userId = participantRowUserId(row);
  return participantRowDisplayLabel(row, userId);
}
