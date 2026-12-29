import { Eye, Lock } from "lucide-react";

import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { AUDIENCE_COPY as COPY, AUDIENCE_OPTIONS } from "@/constants/spaces";

/** Who a new comment or file is for. Shown only in a space that lets the client in. */
export function AudienceChoice({ teamOnly, onChange }: { teamOnly: boolean; onChange: (teamOnly: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <SegmentedTabs label={COPY.label} value={teamOnly ? "team" : "client"} onChange={(next) => onChange(next === "team")} options={AUDIENCE_OPTIONS} />
      <span className="text-xs text-wt-text-muted">{teamOnly ? COPY.teamHint : COPY.clientHint}</span>
    </div>
  );
}

/** Beside a comment or file: whether the client can read it. */
export function AudienceMark({ teamOnly }: { teamOnly: boolean }) {
  const Icon = teamOnly ? Lock : Eye;
  return <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-wt-text-muted"><Icon aria-hidden className="size-3" />{teamOnly ? COPY.team : COPY.client}</span>;
}
