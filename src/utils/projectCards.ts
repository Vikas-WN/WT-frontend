import { allocationTimeline, type AllocationTimelineView } from "@/utils/allocationTimeline";
import { formatProjectTypeCode, projectTypeCodeFromRow } from "@/utils/projectTypes";

export interface ProjectCard {
  code: string;
  name: string;
  client: string;
  type: string;
  opportunities: string[];
  accountManager: string;
  accountManagerEmail: string;
  deliveryManager: string;
  start: string;
  end: string;
  timeline: AllocationTimelineView;
  state: "active" | "ended" | "upcoming" | "inactive";
  raw: Record<string, unknown>;
}

function stateOf(row: Record<string, unknown>, timeline: AllocationTimelineView): ProjectCard["state"] {
  if (timeline.tone === "quiet") return "ended";
  if ((row.is_active ?? row.isActive) === false) return "inactive";
  return timeline.tone === "upcoming" ? "upcoming" : "active";
}

/** One project from the API, ready for the list. */
export function toProjectCard(row: Record<string, unknown>, typeLabels: Record<string, string>, today: Date = new Date()): ProjectCard {
  const text = (...keys: string[]) => String(keys.map((key) => row[key]).find((value) => value !== undefined && value !== null) ?? "").trim();
  const code = text("project_code", "projectCode");
  const start = text("start_date", "startDate");
  const end = text("end_date", "endDate");
  const timeline = allocationTimeline(start, end, today);
  const opportunities = Array.isArray(row.opportunities) ? row.opportunities : [];
  return {
    code,
    name: text("project_name", "projectName") || code,
    client: text("client_name", "clientName"),
    type: formatProjectTypeCode(projectTypeCodeFromRow(row), typeLabels),
    opportunities: opportunities.map((item: Record<string, unknown> | null) =>
      String(item?.opp_name ?? item?.oppName ?? item?.opp_id ?? item?.oppId ?? "")
    ),
    accountManager: text("account_manager_name", "accountManagerName"),
    accountManagerEmail: text("account_manager_email", "accountManagerEmail"),
    deliveryManager: text("delivery_manager_name", "deliveryManagerName"),
    start,
    end,
    timeline,
    state: stateOf(row, timeline),
    raw: row,
  };
}
