"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { NON_WORKING_DAY_COPY as COPY } from "@/constants/nonWorkingDay";
import type { NonWorkingDay } from "@/utils/timelog/nonWorkingDay";

/** "You are off that day — still add time logs?" Shown before the Add entry form opens on a day off. */
export function NonWorkingDayDialog(props: {
  reason: NonWorkingDay | null;
  dateLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { reason } = props;
  return (
    <ConfirmDialog
      open={reason !== null}
      title={reason ? COPY.title[reason.kind] : ""}
      description={reason ? `${COPY.description[reason.kind](props.dateLabel, reason.name)} ${COPY.question}` : undefined}
      confirmLabel={COPY.confirm}
      cancelLabel={COPY.cancel}
      onConfirm={props.onConfirm}
      onCancel={props.onCancel}
    />
  );
}
