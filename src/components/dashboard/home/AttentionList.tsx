"use client";

import { CalendarDays, ClipboardList, Clock, GraduationCap, HeartPulse, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { HOME_ATTENTION_COPY as COPY, HOME_ATTENTION_MAX_ROWS } from "@/constants/homeAttention";
import type { AttentionItem, AttentionKind } from "@/hooks/dashboard/useHomeAttention";

const ICON: Record<AttentionKind, LucideIcon> = { hours: Clock, training: GraduationCap, overwork: HeartPulse, form: ClipboardList, event: CalendarDays };

function AttentionRow({ item }: { item: AttentionItem }) {
  const Icon = ICON[item.kind];
  return (
    <li className="flex items-center gap-3 px-4 py-2">
      <Icon className="size-4 shrink-0 text-wt-text-faint" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-center">
        <p className="min-w-0 text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{item.title}</p>
        <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-sm text-wt-text-muted">
          {item.overdue ? <WtStatusBadge tone="danger">{COPY.overdue}</WtStatusBadge> : null}
          {item.detail ? <span className="min-w-0">{item.detail}</span> : null}
        </p>
      </div>
      <Button size="sm" variant="outline" nativeButton={false} aria-label={`${item.action}: ${item.title}`} render={<Link href={item.href} />}>{item.action}</Button>
    </li>
  );
}

/** What has a next step for this person, one line each. Renders nothing when there is nothing to do. */
export function AttentionList({ items }: { items: readonly AttentionItem[] }) {
  // UI state: whether the less urgent rows are shown too.
  const [expanded, setExpanded] = useState(false);
  if (items.length === 0) return null;
  const rest = items.length - HOME_ATTENTION_MAX_ROWS;
  const shown = expanded ? items : items.slice(0, HOME_ATTENTION_MAX_ROWS);
  return (
    <section aria-labelledby="home-attention" className="wt-home-card">
      <h2 id="home-attention" className="px-4 pb-1 pt-3 text-base font-semibold text-wt-text">
        {COPY.title}
        <span className="ml-2 font-normal tabular-nums text-wt-text-muted">{items.length}</span>
      </h2>
      <ul className="divide-y divide-wt-border">
        {shown.map((item) => <AttentionRow key={item.key} item={item} />)}
      </ul>
      {rest > 0 ? (
        <div className="border-t border-wt-border px-2 py-1">
          <Button size="sm" variant="ghost" aria-expanded={expanded} onClick={() => setExpanded((open) => !open)}>{expanded ? COPY.showLess : COPY.showAll(rest)}</Button>
        </div>
      ) : null}
    </section>
  );
}
