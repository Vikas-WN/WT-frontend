import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { PersonAvatar } from "@/components/dashboard/allocation/PersonAvatar";
import { ShareRing } from "@/components/dashboard/allocation/ShareRing";
import { ColleagueProfileLink } from "@/components/dashboard/my-allocations/ColleagueProfilePageClient";
import { MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import type { MyAllocationProject } from "@/hooks/allocation/useMyAllocationsDetail";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { known, percentOf } from "@/utils/myAllocations";
import { formatRoleDisplayValue } from "@/utils/roles";

/** Who runs the project and who is on it; a name opens that colleague's profile. */
export function MyProjectPeople({ project, hideOperationalDetails }: { project: MyAllocationProject; hideOperationalDetails: boolean }) {
  return (
    <div className="space-y-6 border-t border-wt-border px-4 py-5 sm:px-5">
      <section>
        <h4 className="mb-3 text-sm font-semibold text-wt-text">{COPY.managers}</h4>
        {project.projectManagers.length ? (
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {project.projectManagers.map((manager) => (
              <li key={`${manager.userId}-${manager.employeeEmail}`} className="flex min-w-0 items-center gap-3 text-sm">
                <PersonAvatar name={manager.employeeName} email={manager.employeeEmail} />
                <div className="min-w-0">
                  <ColleagueProfileLink empId={manager.empId} label={manager.employeeName} />
                  <p className="truncate text-xs text-wt-text-muted">{manager.employeeEmail}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">{COPY.noManager}</p>
        )}
      </section>
      <section>
        <h4 className="mb-3 text-sm font-semibold text-wt-text">{COPY.team}</h4>
        {project.teamMembers.length ? (
          <ul className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
            {project.teamMembers.map((member) => {
              const start = known(member.startDate);
              const end = known(member.endDate);
              return (
                <li key={`${member.userId}-${member.employeeEmail}`} className="min-w-0 space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <PersonAvatar name={member.employeeName} email={member.employeeEmail} />
                    <div className="min-w-0 flex-1">
                      <ColleagueProfileLink empId={member.empId} label={member.employeeName} />
                      <p className="truncate text-xs text-wt-text-muted">{[known(formatRoleDisplayValue(member.role)), member.employeeEmail].filter(Boolean).join(" · ")}</p>
                    </div>
                    {hideOperationalDetails ? null : <ShareRing percent={percentOf(member.allocatedPercent)} />}
                  </div>
                  {hideOperationalDetails ? null : <AllocationTimeline start={start} end={end} timeline={allocationTimeline(start, end)} />}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">{COPY.noTeam}</p>
        )}
      </section>
    </div>
  );
}
