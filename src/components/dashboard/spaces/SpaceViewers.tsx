import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SPACE_COPY as COPY } from "@/constants/spaces";
import type { SpaceViewers as Viewers } from "@/types/space";

/** Who else has the space open now. The green dot: what they change shows up here by itself. */
export function SpaceViewers({ live, viewers }: { live: boolean; viewers: Viewers }) {
  if (!live) return null;
  const more = viewers.count - viewers.people.length;
  return (
    <div role="group" aria-label={COPY.viewers(Math.max(viewers.count, 1))} title={COPY.viewers(Math.max(viewers.count, 1))} className="flex items-center gap-2">
      <span title={COPY.live} className="size-2 shrink-0 rounded-full bg-wt-success-solid" />
      <span className="flex items-center -space-x-1.5">
        {viewers.people.map((person) => <SpaceFace key={person.user_id} person={person} size="xs" className="ring-2 ring-wt-bg" />)}
      </span>
      {more > 0 ? <span className="text-xs tabular-nums text-wt-text-muted">+{more}</span> : null}
    </div>
  );
}
