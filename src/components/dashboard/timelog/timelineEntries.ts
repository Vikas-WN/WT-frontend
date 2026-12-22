import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { formatTimeRange12 } from "@/utils/timelog/timeInput";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import type { TimelogProjectOption } from "@/utils/timelog/categories";
import { waveOrigin, type SubmitWave } from "@/utils/timelog/submitWave";
import type { TimelineEntry } from "./DayTimeline";

const TONE: Record<string, TimelineEntry["tone"]> = {
  APPROVED: "approved", SUBMITTED: "submitted", PENDING: "submitted", REJECTED: "rejected",
};

export function toTimelineEntries(entries: DayTimelogEntry[], projectOptions: TimelogProjectOption[], wave: SubmitWave | null = null): TimelineEntry[] {
  return entries.map((entry) => ({
    id: entry.id,
    start_time: entry.start_time,
    end_time: entry.end_time,
    waveFrom: waveOrigin(entry, wave),
    tone: TONE[entry.status.toUpperCase()] ?? "draft",
    label: `${resolveTimelogProjectLabel(entry, projectOptions)} ${formatTimeRange12(entry.start_time, entry.end_time) ?? ""}`.trim(),
  }));
}
