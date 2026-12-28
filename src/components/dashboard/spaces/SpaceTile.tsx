import Link from "next/link";

import { SPACE_ROLE, SPACES_COPY as COPY } from "@/constants/spaces";
import { spaceHref } from "@/constants/routes";
import type { SpaceCard } from "@/types/space";

export function SpaceTile({ space }: { space: SpaceCard }) {
  return (
    <Link
      href={spaceHref(space.key)}
      className="flex h-full flex-col gap-2 rounded-xl border border-wt-border bg-wt-surface-1 p-4 outline-none transition-colors hover:border-wt-border-hi hover:bg-wt-surface-2 focus-visible:ring-2 focus-visible:ring-wt-brand"
    >
      <span className="flex items-start gap-3">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg bg-wt-brand-soft text-sm font-semibold text-wt-brand">{space.key.slice(0, 2)}</span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-wt-text">{space.name}</span>
          <span className="block truncate text-sm text-wt-text-muted">{space.key} · {space.project_name}</span>
        </span>
      </span>
      {space.description ? <span className="line-clamp-2 text-sm text-wt-text-muted">{space.description}</span> : null}
      <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-wt-text-muted">
        <span className="font-medium text-wt-text">{COPY.open(space.open_tickets)}</span>
        {space.my_tickets > 0 ? <span>{COPY.mine(space.my_tickets)}</span> : null}
        <span className="ml-auto">{SPACE_ROLE[space.role].label}</span>
      </span>
    </Link>
  );
}
