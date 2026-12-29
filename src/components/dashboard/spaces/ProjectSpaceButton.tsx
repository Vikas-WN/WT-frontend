"use client";

import Link from "next/link";
import { useState } from "react";

import { CreateSpaceDialog } from "@/components/dashboard/spaces/CreateSpaceDialog";
import { Button } from "@/components/ui/button";
import { spaceHref } from "@/constants/routes";
import { PROJECT_SPACE_COPY as COPY } from "@/constants/spaces";
import { useProjectSpace } from "@/hooks/spaces/useSpaces";

/** From a project to its space, or to a new one. Nothing for someone who can do neither. */
export function ProjectSpaceButton({ projectCode, projectName }: { projectCode: string; projectName: string }) {
  const { space, choice } = useProjectSpace(projectCode);
  // UI state: the dialog to create the space.
  const [creating, setCreating] = useState(false);
  if (space) return <Button variant="outline" size="sm" nativeButton={false} aria-label={COPY.openOf(projectName)} render={<Link href={spaceHref(space.key)} />}>{COPY.open}</Button>;
  if (!choice) return null;
  return (
    <>
      <Button variant="outline" size="sm" aria-label={COPY.createOf(projectName)} onClick={() => setCreating(true)}>{COPY.create}</Button>
      {creating ? <CreateSpaceDialog choices={[choice]} onClose={() => setCreating(false)} /> : null}
    </>
  );
}
