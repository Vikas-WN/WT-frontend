"use client";

import { useState } from "react";

import { AppearanceSettings } from "@/components/dashboard/spaces/settings/AppearanceSettings";
import { BoardSettings } from "@/components/dashboard/spaces/settings/BoardSettings";
import { ClientAccessSettings } from "@/components/dashboard/spaces/settings/ClientAccessSettings";
import { DeleteSpaceSettings } from "@/components/dashboard/spaces/settings/DeleteSpaceSettings";
import { DetailsSettings } from "@/components/dashboard/spaces/settings/DetailsSettings";
import { StatusSettings } from "@/components/dashboard/spaces/settings/StatusSettings";
import { WorkTypeSettings } from "@/components/dashboard/spaces/settings/WorkTypeSettings";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SPACE_SETTINGS_COPY as COPY, SPACE_SETTINGS_PARTS } from "@/constants/spaces";
import type { Space } from "@/types/space";

/** Each part keeps its own draft, also while another one is shown. A saved change comes back from the server, and that part starts from it afresh. */
export function SpaceSettings({ space }: { space: Space }) {
  // UI state: which part is shown.
  const [part, setPart] = useState<string>(SPACE_SETTINGS_PARTS[0].value);
  return (
    <div className="max-w-5xl space-y-4">
      <SegmentedTabs label={COPY.parts} value={part} onChange={setPart} options={SPACE_SETTINGS_PARTS} />
      <div hidden={part !== "general"} className="space-y-4">
        <DetailsSettings key={`details ${space.key} ${space.name} ${space.description}`} space={space} />
        <AppearanceSettings key={space.key} space={space} />
        <ClientAccessSettings space={space} />
        <DeleteSpaceSettings space={space} />
      </div>
      <div hidden={part !== "workflow"} className="space-y-4">
        <StatusSettings key={`statuses ${JSON.stringify([space.statuses, space.moves, space.restrict_moves])}`} space={space} />
        <WorkTypeSettings key={`types ${JSON.stringify(space.work_types)}`} space={space} />
      </div>
      <div hidden={part !== "boards"}><BoardSettings space={space} /></div>
    </div>
  );
}
