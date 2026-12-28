import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import type { TimelogProjectOption } from "@/utils/timelog/categories";

export type TimelogTableProps = {
  entries: DayTimelogEntry[];
  total: number;
  page: number;
  size: number;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  projectOptions?: TimelogProjectOption[];
  /** yyyy-mm-dd: show that day on the calendar. */
  onOpenDay: (dateKey: string) => void;
  onOpenCalendar: () => void;
};
