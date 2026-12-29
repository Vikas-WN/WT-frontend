import Link from "next/link";

import { SpaceLogo } from "@/components/dashboard/spaces/SpaceLogo";
import { spaceHref } from "@/constants/routes";
import { SPACES_COPY as COPY } from "@/constants/spaces";
import type { SpaceCard } from "@/types/space";
import { ticketWhen } from "@/utils/ticketTime";

/** One space in the list: what it is, how much is open, and how much of that is mine. */
export function SpaceTile({ space }: { space: SpaceCard }) {
  return (
    <Link href={spaceHref(space.key)} className="flex w-full flex-col gap-4 rounded-2xl border border-wt-border bg-wt-surface-1 p-5 outline-none transition-[border-color,box-shadow] duration-150 hover:border-wt-border-hi hover:shadow-md focus-visible:ring-2 focus-visible:ring-wt-brand motion-reduce:transition-none">
      <span className="flex items-center gap-3">
        <SpaceLogo space={space} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-wt-text">{space.name}</span>
          <span className="block truncate text-xs text-wt-text-muted">{space.key} · {space.project_name}</span>
        </span>
      </span>
      {space.description ? <span className="line-clamp-2 text-sm text-wt-text-muted">{space.description}</span> : null}
      <span className="mt-auto flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-wt-text-muted">
        <span><span className="font-semibold tabular-nums text-wt-text">{space.open_tickets}</span> {COPY.openLabel}</span>
        <span><span className="font-semibold tabular-nums text-wt-text">{space.my_tickets}</span> {COPY.mineLabel}</span>
        <span className="ml-auto text-xs">{space.role === "ADMIN" ? COPY.administers : null}</span>
      </span>
      <span className="text-xs text-wt-text-muted">{COPY.lastActivity(ticketWhen(space.last_activity_at))}</span>
    </Link>
  );
}
