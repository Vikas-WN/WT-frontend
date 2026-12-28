import type { ReactNode } from "react";

import { PersonFace, type PersonFaceProps } from "@/components/dashboard/ui/person/PersonFace";
import { cn } from "@/lib/utils";

/** The face left of a name, however that name is written: as text, as a link, with a line below it. */
export function WithFace({ children, className, ...face }: PersonFaceProps & { children: ReactNode }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <PersonFace {...face} />
      <span className="min-w-0 flex-1">{children}</span>
    </span>
  );
}
