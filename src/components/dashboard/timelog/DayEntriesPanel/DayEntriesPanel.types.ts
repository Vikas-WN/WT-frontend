import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import type { TimelogProjectOption } from "@/utils/timelog/categories";
import type { SubmitWave } from "@/utils/timelog/submitWave";

export type DayEntriesPanelProps = {
  /** yyyy-mm-dd */
  selectedDate: string;
  entries: DayTimelogEntry[];
  /** Hours usually logged that day; 0 on a day off. */
  usualHours: number;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  onRetry: () => void;
  projectOptions: TimelogProjectOption[];
  /** The submit being played on this day, if any. */
  wave: SubmitWave | null;
  onAdd: () => void;
  onEdit: (entry: DayTimelogEntry) => void;
  onDelete: (entryId: number) => Promise<void>;
  onSubmit: () => void;
};
