"use client";

import { ProjectSpaceButton } from "@/components/dashboard/spaces/ProjectSpaceButton";
import { SpaceLogo } from "@/components/dashboard/spaces/SpaceLogo";
import { PROJECT_SPACE_COPY as COPY, SPACES_COPY } from "@/constants/spaces";
import { useProjectSpace } from "@/hooks/spaces/useSpaces";

/** The project's space beside its people, or the way to a new one. */
export function ProjectSpace({ projectCode, projectName }: { projectCode: string; projectName: string }) {
  const { space, choice } = useProjectSpace(projectCode);
  if (!space && !choice) return null;
  return (
    <section aria-label={COPY.title} className="flex flex-wrap items-center gap-3 rounded-xl border border-wt-border p-4">
      {space ? <SpaceLogo space={space} /> : null}
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-wt-text">{space?.name ?? COPY.none}</h3>
        <p className="text-sm text-wt-text-muted">{space ? SPACES_COPY.open(space.open_tickets) : COPY.noneHint}</p>
      </div>
      <ProjectSpaceButton projectCode={projectCode} projectName={projectName} />
    </section>
  );
}
