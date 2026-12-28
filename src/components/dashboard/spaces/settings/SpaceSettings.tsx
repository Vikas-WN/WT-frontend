import { AppearanceSettings } from "./AppearanceSettings";
import { BoardSettings } from "@/components/dashboard/spaces/settings/BoardSettings";
import { DetailsSettings } from "@/components/dashboard/spaces/settings/DetailsSettings";
import { StatusSettings } from "@/components/dashboard/spaces/settings/StatusSettings";
import { WorkTypeSettings } from "@/components/dashboard/spaces/settings/WorkTypeSettings";
import type { Space } from "@/types/space";

/** Each part keeps its own draft. A saved change comes back from the server, and that part starts from it afresh. */
export function SpaceSettings({ space }: { space: Space }) {
  return (
    <div className="max-w-6xl space-y-5">
      <DetailsSettings key={`details ${space.key} ${space.name} ${space.description}`} space={space} />
      <AppearanceSettings key={space.key} space={space} />
      <StatusSettings key={`statuses ${JSON.stringify([space.statuses, space.moves, space.restrict_moves])}`} space={space} />
      <WorkTypeSettings key={`types ${JSON.stringify(space.work_types)}`} space={space} />
      <BoardSettings space={space} />
    </div>
  );
}
