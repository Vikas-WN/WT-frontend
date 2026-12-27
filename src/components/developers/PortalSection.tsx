import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PortalSectionProps {
  title: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** A part of a page with a heading that can be linked to. */
export function PortalSection({ title, id, className, children }: PortalSectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-32 space-y-4", className)}>
      <h2 className="text-lg font-semibold tracking-tight text-wt-text">{title}</h2>
      {children}
    </section>
  );
}
