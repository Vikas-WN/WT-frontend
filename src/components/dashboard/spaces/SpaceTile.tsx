import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SPACE_ROLE } from "@/constants/spaces";
import { spaceHref } from "@/constants/routes";
import type { SpaceCard } from "@/types/space";
import { SpaceLogo } from "./SpaceLogo";

export function SpaceTile({ space }: { space: SpaceCard }) {
  return (
    <Link href={spaceHref(space.key)} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-4 rounded-2xl border border-wt-border bg-wt-surface-1 p-5 transition-colors hover:border-wt-brand focus-visible:ring-2 focus-visible:ring-wt-brand lg:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
      <SpaceLogo space={space} />
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-lg font-semibold text-wt-text">{space.name}</span>
          <span className="rounded-md bg-wt-brand-soft px-2 py-1 font-mono text-xs text-wt-brand">{space.key}</span>
        </span>
        <span className="mt-1 block truncate text-sm text-wt-text-muted">{space.project_name}</span>
        {space.description && <span className="mt-1 line-clamp-2 text-sm text-wt-text-muted">{space.description}</span>}
      </span>
      <span className="col-span-3 flex items-center gap-6 border-t border-wt-border pt-3 lg:col-span-1 lg:border-l lg:border-t-0 lg:px-6 lg:pt-0">
        {[[space.open_tickets, "Open"], [space.my_tickets, "Assigned to me"]].map(([count, label]) => (
          <span key={label} className="text-xs text-wt-text-muted"><span className="block text-xl font-semibold tabular-nums text-wt-text">{count}</span>{label}</span>
        ))}
        <span className="ml-auto rounded-full bg-wt-surface-3 px-3 py-1 text-xs font-medium text-wt-text">{SPACE_ROLE[space.role].label}</span>
      </span>
      <ArrowUpRight aria-hidden className="col-start-3 row-start-1 size-5 text-wt-text-muted group-hover:text-wt-brand lg:col-start-4" />
    </Link>
  );
}
