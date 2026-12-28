"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
import { useWindowCandidates } from "@/hooks/pulse/usePulse";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { formatWeight } from "@/utils/kpiParameters";
import { plainName } from "@/utils/pulse/plainName";

interface Choice { id: number; name: string; detail: string }

/** Find anyone, or open someone who already has KPIs of their own. */
export function PersonPicker({ userId, onPick }: { userId: number | null; onPick: (id: number) => void }) {
  // What is typed in the search; emptied once someone is chosen.
  const [query, setQuery] = useState("");
  const candidates = useWindowCandidates(useSearchTerm(query));
  const people = useQuery({ queryKey: [...PULSE_QUERY_KEYS.all, "person-kpis", "people"], queryFn: () => hrmsService.getPeopleWithKpis() });
  const searching = query.trim().length > 0;
  const loading = searching ? candidates.isLoading : people.isLoading;
  const failed = searching ? candidates.isError : people.isError;
  const choices: Choice[] = searching
    ? (candidates.data ?? []).map((c) => ({ id: c.id, name: c.name, detail: [c.emp_id, c.email].filter(Boolean).join(" · ") }))
    : (people.data ?? []).map((p) => ({ id: p.person.id, name: p.person.name, detail: `${p.count} ${p.count === 1 ? "KPI" : "KPIs"}, ${formatWeight(Number(p.weight_total))}` }));
  const empty = searching ? "No one found." : "Nobody yet. Search for a person to start.";

  return (
    <div className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
      <div className="p-2"><SearchInput id="kpi-person-search" value={query} onChange={setQuery} placeholder="Search by name or ID" aria-label="Search employees" /></div>
      <h3 className="border-t border-wt-border px-4 pb-1 pt-2.5 text-xs font-medium text-wt-text-muted">{searching ? "Search results" : "People with their own set"}</h3>
      {choices.length === 0 ? <p className="px-4 pb-4 pt-1 text-sm text-wt-text-muted">{loading ? "Loading…" : failed ? "Couldn't load the people. Try again in a moment." : empty}</p> : null}
      <ul className="max-h-[60vh] overflow-y-auto pb-1">
        {choices.map((choice) => (
          <li key={choice.id}>
            <button type="button" onClick={() => { onPick(choice.id); setQuery(""); }} aria-current={choice.id === userId ? "true" : undefined} className={cn("w-full cursor-pointer px-4 py-1.5 text-left transition-colors", choice.id === userId ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}>
              <WithFace name={choice.name} who={personKey({ userId: choice.id })} card={false}><span className="block text-sm font-medium text-wt-text">{plainName(choice.name)}</span>
              <span className="block truncate text-xs text-wt-text-muted">{choice.detail}</span></WithFace>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
