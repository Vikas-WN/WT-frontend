"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { DEPARTMENT_COPY as COPY } from "@/constants/insightsDepartmentCopy";
import { cn } from "@/lib/utils";
import { bandsInDepartment, plural, type DepartmentBand, type DepartmentMember } from "@/utils/pulse/insightsReading";

/** A header row that folds its content away. */
function Fold({ header, children, nested = false }: { header: ReactNode; children: ReactNode; nested?: boolean }) {
  // Local UI state only: whether this group is open. Everything starts folded.
  const [open, setOpen] = useState(false);
  return (
    <div className={cn(nested && "border-t border-wt-border")}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-1 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand"
      >
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform", !open && "-rotate-90")} />
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">{header}</span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div inert={!open} className="min-h-0 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

function MemberRow({ member }: { member: DepartmentMember }) {
  return (
    <li className="grid grid-cols-1 gap-1.5 border-t border-wt-border py-2 pl-7 pr-1 sm:grid-cols-[minmax(0,1fr)_repeat(3,8.5rem)] sm:items-center sm:gap-2">
      <WithFace name={member.name} who={personKey({ empId: member.emp_id, userId: member.user_id })}>
        <span className="block truncate text-sm text-wt-text">{member.name}</span>
        {member.emp_id ? <span className="block text-xs text-wt-text-muted">{member.emp_id}</span> : null}
      </WithFace>
      {[
        [COPY.columns.self, member.employee_average],
        [COPY.columns.manager, member.manager_average],
        [COPY.columns.result, member.six_month_result],
      ].map(([label, score]) => (
        <span key={label as string} className="flex items-center gap-2 sm:justify-start">
          <span className="w-14 text-xs text-wt-text-muted sm:hidden">{label}</span>
          <LevelPill score={score as number | null} short exact size="xs" />
        </span>
      ))}
    </li>
  );
}

function BandGroup({ band }: { band: DepartmentBand }) {
  return (
    <Fold
      nested
      header={
        <>
          <span className="min-w-0 truncate text-sm font-medium text-wt-text">
            {band.band} <span className="text-xs font-normal text-wt-text-muted">{plural(band.members.length, "person", "people")}</span>
          </span>
          {band.average != null ? <LevelPill score={band.average} short exact size="xs" /> : <span className="text-xs text-wt-text-muted">{COPY.noResult}</span>}
        </>
      }
    >
      <ul>
        {band.members.map((m) => (
          <MemberRow key={m.user_id} member={m} />
        ))}
      </ul>
    </Fold>
  );
}

/** One department as a drop-down: its bands, and inside each band the people with their ratings. */
export function DepartmentFold({
  department,
  people,
  bandOrder,
  header,
}: {
  department: string;
  people: readonly (DepartmentMember & { band?: string | null })[];
  bandOrder: readonly string[];
  header: ReactNode;
}) {
  const bands = bandsInDepartment(people, bandOrder);
  return (
    <Fold header={header}>
      <div className="pl-6" aria-label={`${department} bands`}>
        {bands.map((band) => (
          <BandGroup key={band.band} band={band} />
        ))}
      </div>
    </Fold>
  );
}
