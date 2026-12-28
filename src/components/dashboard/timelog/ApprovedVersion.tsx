import { TIMELOG_REVIEW_COPY } from "@/constants/timelogReview";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { approvedValues } from "@/utils/timelog/approvedVersion";

const COPY = TIMELOG_REVIEW_COPY.correction;

/** For a changed approved entry: what was approved before, and who decides the change. */
export function ApprovedVersion({ entry, canDecide }: { entry: DayTimelogEntry; canDecide: boolean }) {
  const approved = entry.approved_version;
  if (!approved) return null;
  const values = approvedValues(approved, entry);
  return (
    <div className="mt-1 rounded-md border border-wt-warning-line bg-wt-warning-soft px-2.5 py-1.5 text-xs whitespace-normal text-wt-text [overflow-wrap:anywhere]">
      <p className="font-semibold">{canDecide ? COPY.badge : `${COPY.badge} · ${COPY.withHr}`}</p>
      {values.length ? (
        <p>{COPY.was} {values.join(" · ")}{approved.reviewed_by ? ` ${COPY.approvedBy(approved.reviewed_by)}` : ""}</p>
      ) : null}
    </div>
  );
}
