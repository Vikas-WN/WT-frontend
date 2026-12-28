"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TRAINING_DETAIL_COPY } from "@/constants/learning";
import { cleanEmployeeName } from "@/utils/employeeDirectory";

function trainerRowUserId(row: Record<string, unknown>): string {
  return String(
    row.trainer_user_id ?? row.trainerUserId ?? row.user_id ?? row.userId ?? ""
  ).trim();
}

function trainerRowName(row: Record<string, unknown>): string {
  return cleanEmployeeName({
    name: String(row.name ?? row.employee_name ?? row.trainer_name ?? "Trainer").trim() || "Trainer",
  });
}

interface AssignedTrainersListProps {
  rows: Array<Record<string, unknown>>;
  loading?: boolean;
  canManage?: boolean;
  removingUserId?: string | null;
  onRemove?: (trainerUserId: string) => void;
}

export function AssignedTrainersList({ rows, loading, canManage, removingUserId, onRemove }: AssignedTrainersListProps) {
  if (loading) return <p className="px-4 py-3 text-sm text-wt-text-muted">Loading trainers…</p>;
  if (!rows.length) return <EmptyState title={TRAINING_DETAIL_COPY.trainers.empty} description={TRAINING_DETAIL_COPY.trainers.emptyHint} />;
  return (
    <ul className="divide-y divide-wt-border">
      {rows.map((row) => {
        const userId = trainerRowUserId(row);
        const name = trainerRowName(row);
        const isRemoving = Boolean(userId && removingUserId === userId);
        return (
          <li key={userId || name} className="flex items-center gap-3 px-4 py-2">
            <PersonFace name={name} who={personKey({ userId })} />
            <p className="min-w-0 flex-1 text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{name}</p>
            {canManage && userId && onRemove ? (
              <Button type="button" variant="ghost" size="sm" disabled={isRemoving} onClick={() => onRemove(userId)} aria-label={`Remove ${name}`}>{isRemoving ? "Removing…" : "Remove"}</Button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
