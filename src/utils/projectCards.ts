import { allocationTimeline, type AllocationTimelineView } from "@/utils/allocationTimeline";
import { formatProjectTypeCode, projectTypeCodeFromRow } from "@/utils/projectTypes";

export interface ProjectCard {
  code: string;
  name: string;
  /** The client, or the project's type when it has none. */
  subtitle: string;
  start: string;
  end: string;
  timeline: AllocationTimelineView;
  state: "active" | "ended" | "upcoming";
  opportunities: string[];
}

export function toProjectCard(row: Record<string, unknown>, typeLabels: Record<string, string>, today: Date = new Date()): ProjectCard {
  const text = (...keys: string[]) => String(keys.map((key) => row[key]).find((value) => value !== undefined && value !== null) ?? "").trim();
  const code = text("project_code", "projectCode");
  const start = text("start_date", "startDate");
  const end = text("end_date", "endDate");
  const timeline = allocationTimeline(start, end, today);
  const opportunities = Array.isArray(row.opportunities) ? (row.opportunities as Record<string, unknown>[]) : [];
  return {
    code,
    name: text("project_name", "projectName") || code,
    subtitle: text("client_name", "clientName") || formatProjectTypeCode(projectTypeCodeFromRow(row), typeLabels),
    start,
    end,
    timeline,
    state: timeline.tone === "quiet" ? "ended" : timeline.tone === "upcoming" ? "upcoming" : "active",
    opportunities: opportunities.map((o) => String(o.opp_name ?? o.oppName ?? o.opp_id ?? o.oppId ?? "")),
  };
}
