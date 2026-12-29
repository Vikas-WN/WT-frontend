"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

import { MyAllocationLine } from "@/components/dashboard/my-allocations/MyAllocationLine";
import { MyProjectPeople } from "@/components/dashboard/my-allocations/MyProjectPeople";
import { ProjectSpaceButton } from "@/components/dashboard/spaces/ProjectSpaceButton";
import { Button } from "@/components/ui/button";
import { CAPACITY_LABELS, MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import type { MyAllocationProject } from "@/hooks/allocation/useMyAllocationsDetail";
import { cn } from "@/lib/utils";
import { canSeeTeamFigures } from "@/utils/myAllocations";

/** One of my projects: my part in it first, and the people on it when asked. */
export function MyProjectItem({ project, isHr, hideOperationalDetails, defaultOpen }: { project: MyAllocationProject; isHr: boolean; hideOperationalDetails: boolean; defaultOpen: boolean }) {
  // UI state: whether the people are shown.
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const people = project.projectManagers.length + project.teamMembers.length;
  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-48 flex-1">
          <h3 className="text-sm font-semibold text-wt-text [overflow-wrap:anywhere]">{project.projectName}</h3>
          <p className="text-xs text-wt-text-muted">{[project.clientName, CAPACITY_LABELS[project.capacity]].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
          <ProjectSpaceButton projectCode={project.projectCode} projectName={project.projectName} />
          <Button type="button" variant="ghost" size="sm" aria-expanded={open} aria-controls={id} aria-label={`${COPY.people(people)}. ${COPY.peopleOn(project.projectName)}`} onClick={() => setOpen(!open)}>
            {COPY.people(people)}
            <ChevronDown aria-hidden className={cn("size-4", open && "rotate-180")} />
          </Button>
        </div>
      </div>
      <div className="mt-2">
        {project.myAllocation ? <MyAllocationLine row={project.myAllocation} hideOperationalDetails={hideOperationalDetails} /> : <p className="text-sm text-wt-text-muted">{COPY.managerOnly}</p>}
      </div>
      <div id={id}>{open ? <MyProjectPeople project={project} showFigures={canSeeTeamFigures(project.capacity, isHr, hideOperationalDetails)} /> : null}</div>
    </li>
  );
}
