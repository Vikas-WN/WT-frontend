import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import type { ReactNode } from "react";

import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { ColleagueProfileLink } from "@/components/dashboard/my-allocations/ColleagueProfileLink";
import { MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import type { MyAllocationProject, TeamMemberRow } from "@/hooks/allocation/useMyAllocationsDetail";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { known } from "@/utils/myAllocations";
import { formatRoleDisplayValue } from "@/utils/roles";

function Person({ name, email, empId, detail, children }: { name: string; email: string; empId: string | null; detail: string; children?: ReactNode }) {
  return (
    <li className="min-w-0 space-y-2 text-sm">
      <div className="flex min-w-0 items-center gap-2.5">
        <PersonFace name={name} who={personKey({ email: email })} />
        <div className="min-w-0">
          <ColleagueProfileLink empId={empId} label={name} />
          <p className="truncate text-xs text-wt-text-muted" title={detail}>{detail}</p>
        </div>
      </div>
      {children}
    </li>
  );
}

function MemberFigures({ member }: { member: TeamMemberRow }) {
  const start = known(member.startDate);
  const end = known(member.endDate);
  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 font-medium tabular-nums text-wt-text">{member.allocatedPercent}</span>
      <AllocationTimeline start={start} end={end} timeline={allocationTimeline(start, end)} className="flex-1" />
    </div>
  );
}

/** Who runs the project and who is on it. Shares and dates only for people who may see them. */
export function MyProjectPeople({ project, showFigures }: { project: MyAllocationProject; showFigures: boolean }) {
  return (
    <div className="space-y-4 pt-3">
      <section>
        <h4 className="mb-2 text-xs font-medium text-wt-text-muted">{COPY.managers}</h4>
        {project.projectManagers.length ? (
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {project.projectManagers.map((manager) => <Person key={`${manager.userId}-${manager.employeeEmail}`} name={manager.employeeName} email={manager.employeeEmail} empId={manager.empId} detail={manager.employeeEmail} />)}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">{COPY.noManager}</p>
        )}
      </section>
      <section>
        <h4 className="mb-2 text-xs font-medium text-wt-text-muted">{COPY.team}</h4>
        {project.teamMembers.length ? (
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {project.teamMembers.map((member) => (
              <Person key={`${member.userId}-${member.employeeEmail}`} name={member.employeeName} email={member.employeeEmail} empId={member.empId} detail={[known(formatRoleDisplayValue(member.role)), member.employeeEmail].filter(Boolean).join(" · ")}>
                {showFigures ? <MemberFigures member={member} /> : null}
              </Person>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">{COPY.noTeam}</p>
        )}
      </section>
    </div>
  );
}
