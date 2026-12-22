import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import type { TimelogProjectOption } from "@/utils/timelog/categories";

export type DayEntriesPanelProps = {
  /** yyyy-mm-dd */
  selectedDate: string;
  entries: DayTimelogEntry[];
  /** Hours usually logged that day; 0 on a day off. */
  usualHours: number;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  projectOptions: TimelogProjectOption[];
  onAdd: () => void;
  onEdit: (entry: DayTimelogEntry) => void;
  onDelete: (entryId: number) => Promise<void>;
  onSubmit: () => void;
};
