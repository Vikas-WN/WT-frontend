"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

import { MyAllocationLine } from "@/components/dashboard/my-allocations/MyAllocationLine";
import { MyProjectPeople } from "@/components/dashboard/my-allocations/MyProjectPeople";
import { CAPACITY_LABELS, MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import type { MyAllocationProject } from "@/hooks/allocation/useMyAllocationsDetail";
import { cn } from "@/lib/utils";

/** One of my projects: my part in it first, and the people behind it when it is opened. */
export function MyProjectCard({ project, hideOperationalDetails, defaultOpen }: { project: MyAllocationProject; hideOperationalDetails: boolean; defaultOpen: boolean }) {
  // UI state: opened to show the people.
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const people = project.projectManagers.length + project.teamMembers.length;
  return (
    <section className="overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="block w-full px-4 py-5 text-left transition-colors hover:bg-wt-surface-2/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--wt-brand)] sm:px-5">
        <span className="flex items-start gap-4">
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-wt-text">{project.projectName}</span>
            <span className="mt-0.5 block text-xs text-wt-text-muted">{[project.clientName, CAPACITY_LABELS[project.capacity]].filter(Boolean).join(" · ")}</span>
          </span>
          {people ? <span className="hidden shrink-0 pt-0.5 text-xs text-wt-text-muted sm:block">{COPY.people(people)}</span> : null}
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform duration-300", open && "rotate-180")} />
        </span>
      </button>
      <div className="px-4 pb-5 sm:px-5">
        {project.myAllocation ? <MyAllocationLine row={project.myAllocation} hideOperationalDetails={hideOperationalDetails} /> : <p className="text-sm text-wt-text-muted">{COPY.managerOnly}</p>}
      </div>
      <div id={id} className="wt-alloc-fold" data-open={open}>
        <div>{open ? <MyProjectPeople project={project} hideOperationalDetails={hideOperationalDetails} /> : null}</div>
      </div>
    </section>
  );
}
