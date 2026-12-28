import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { OPPORTUNITIES_COPY as COPY } from "@/constants/projectRecord";
import type { OpportunityRecord } from "@/types/opportunity";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatOpportunityLabel } from "@/utils/opportunity";

const STATUS_TONE: Record<string, "info" | "success" | "danger"> = { open: "info", won: "success", lost: "danger" };

function dates(opp: OpportunityRecord): string {
  if (!opp.projectStartDate && !opp.projectEndDate) return "";
  return `${formatApiDateDisplay(opp.projectStartDate ?? "") || COPY.unknownStart} – ${formatApiDateDisplay(opp.projectEndDate ?? "") || COPY.openEnd}`;
}

/** Opportunities from WK Business, one short record each. Facts that are not recorded are left out. */
export function OpportunityList({ items }: { items: readonly OpportunityRecord[] }) {
  return (
    <ul className="divide-y divide-wt-border border-y border-wt-border">
      {items.map((opp) => (
        <li key={opp.id} className="py-2.5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 break-words font-medium text-wt-text">{opp.opportunityName}</p>
            {opp.currentStatus ? <WtStatusBadge tone={STATUS_TONE[opp.currentStatus.trim().toLowerCase()] ?? "neutral"}>{formatOpportunityLabel(opp.currentStatus)}</WtStatusBadge> : null}
          </div>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            {[opp.oppId, opp.domain, opp.businessType, opp.billingType, opp.techType, opp.location, opp.probabilityPercent === null ? "" : COPY.probability(opp.probabilityPercent), dates(opp)].filter(Boolean).join(" · ")}
          </p>
          {opp.description ? <p className="mt-1 line-clamp-2 text-xs text-wt-text-muted">{opp.description}</p> : null}
        </li>
      ))}
    </ul>
  );
}
