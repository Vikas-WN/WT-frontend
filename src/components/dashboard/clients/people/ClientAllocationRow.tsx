"use client";

import Link from "next/link";
import { useState } from "react";

import { AllocationFields } from "@/components/dashboard/clients/people/AllocationFields";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ALLOCATION_STATE, CLIENT_PEOPLE_COPY as COPY } from "@/constants/clientPeople";
import { spaceHref } from "@/constants/routes";
import type { ClientAllocation, ClientAllocationInput } from "@/types/clientPeople";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { allocationOf } from "@/utils/clientPeople";

interface Props {
  allocation: ClientAllocation;
  busy: boolean;
  /** Settles when it is saved, and fails when it isn't. */
  onSave: (allocation: ClientAllocationInput) => Promise<unknown>;
  onRemove: () => void;
}

/** One project of someone from a client: from when until when, and whether they can see anything in it yet. */
export function ClientAllocationRow({ allocation, busy, onSave, onRemove }: Props) {
  // The dates while they are being changed; null while they are only shown.
  const [draft, setDraft] = useState<{ project: string; start: string; end: string } | null>(null);
  const next = draft ? allocationOf(draft) : null;
  const state = ALLOCATION_STATE[allocation.state];
  const end = allocation.end_date ? COPY.until(formatApiDateDisplay(allocation.end_date)) : COPY.openEnd;
  const problem = allocation.space_key === null ? COPY.noSpace : allocation.space_open ? null : COPY.closedSpace;

  return (
    <li className="space-y-2 px-3 py-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-wt-text">{allocation.project_name}</p>
          <p className="text-xs text-wt-text-muted">{COPY.from(formatApiDateDisplay(allocation.start_date))} {end}</p>
        </div>
        <WtStatusBadge tone={state.tone}>{state.label}</WtStatusBadge>
      </div>
      {problem && allocation.state !== "ENDED" ? <p className="rounded-md bg-wt-warning-soft px-2.5 py-2 text-xs text-wt-text">{problem}</p> : null}
      {draft ? (
        <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); if (next) void onSave(next).then(() => setDraft(null), () => undefined); }}>
          <AllocationFields fixed draft={draft} onChange={setDraft} projects={[]} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant="brand" disabled={!next || busy}>{COPY.save}</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)}>{COPY.cancel}</Button>
          </div>
        </form>
      ) : (
        <div className="-ml-2 flex flex-wrap gap-1">
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setDraft({ project: String(allocation.project_id), start: allocation.start_date, end: allocation.end_date ?? "" })}>{COPY.change}</Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={onRemove}>{COPY.removeAllocation}</Button>
          {allocation.space_key ? <Button size="sm" variant="ghost" nativeButton={false} render={<Link href={spaceHref(allocation.space_key)} />}>{COPY.toSpace}</Button> : null}
        </div>
      )}
    </li>
  );
}
