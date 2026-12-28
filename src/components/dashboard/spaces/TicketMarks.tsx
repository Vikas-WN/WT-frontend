import { SpaceIcon } from "./SpaceIcon";
import { ChevronDown, ChevronsUp, ChevronUp, Equal, type LucideIcon } from "lucide-react";

import { filledBadgeClass } from "@/components/dashboard/ui/badgeTones";
import { Badge } from "@/components/ui/badge";
import { PRIORITY_LABEL } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { SpaceStatus, StatusCategory, TicketPriority } from "@/types/space";

const PRIORITY: Record<TicketPriority, { icon: LucideIcon; className: string }> = {
  P1: { icon: ChevronsUp, className: "text-wt-danger" },
  P2: { icon: ChevronUp, className: "text-wt-warning" },
  P3: { icon: Equal, className: "text-wt-info" },
  P4: { icon: ChevronDown, className: "text-wt-text-muted" },
};
const TONE: Record<StatusCategory, Parameters<typeof filledBadgeClass>[0]> = { TODO: "neutral", DOING: "info", DONE: "success" };

/** The arrow says how urgent; the short name stands beside it, so colour is never the only sign. */
export function PriorityMark({ priority, symbol, long = false }: { symbol?: string; priority: TicketPriority; long?: boolean }) {
  const { icon: Icon, className } = PRIORITY[priority];
  return (
    <span title={PRIORITY_LABEL[priority]} className="inline-flex shrink-0 items-center gap-1 font-medium text-wt-text" style={{ fontSize: long ? "0.875rem" : "0.75rem" }}>
      {symbol ? <SpaceIcon value={symbol} /> : <Icon aria-hidden className={cn("size-4", className)} />}
      {long ? PRIORITY_LABEL[priority] : priority}
    </span>
  );
}

export function statusSymbol(status?: SpaceStatus) {
  if (!status) return "";
  return status.symbol || ({ open: "⚪", "in progress": "🔵", done: "✅", verify: "🔍", qa: "🧪", closed: "🏁" } as Record<string, string>)[status.name.toLowerCase()] || ({ TODO: "⚪", DOING: "🔵", DONE: "🟢" })[status.category];
}

export function StatusMark({ status }: { status: SpaceStatus | undefined }) {
  if (!status) return null;
  return <Badge variant="secondary" className={filledBadgeClass(TONE[status.category])}><SpaceIcon value={statusSymbol(status)} /> {status.name}</Badge>;
}
