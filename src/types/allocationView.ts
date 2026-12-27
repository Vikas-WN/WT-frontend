import type { AllocationTimelineView } from "@/utils/allocationTimeline";

export type AllocationRecord = Record<string, unknown>;

/** One allocation, ready to show. `raw` is the API row that the actions work on. */
export interface AllocationItem {
  id: string;
  name: string;
  email: string;
  role: string;
  project: string;
  client: string;
  percent: number | null;
  type: string;
  billing: string;
  start: string;
  end: string;
  timeline: AllocationTimelineView;
  /** Free capacity in the talent pool, not a client project. */
  bench: boolean;
  editable: boolean;
  raw: AllocationRecord;
}

export interface AllocationRowHandlers {
  onOpen?: (row: AllocationRecord) => void;
  onEdit?: (row: AllocationRecord) => void;
  onDeallocate?: (row: AllocationRecord) => void;
  onAllocate?: (row: AllocationRecord) => void;
}

export interface EmployeeAllocationsView {
  name: string;
  email: string;
  totalPercent: number;
  highlightedId: string;
  items: AllocationItem[];
}
