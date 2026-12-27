"use client";

import type { ComponentType } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Award, CalendarClock, Gauge, Heart, ListChecks } from "lucide-react";

import { CertificationsPanel } from "@/components/dashboard/pulse/CertificationsPanel";
import { KpiAssignment } from "@/components/dashboard/pulse/KpiAssignment";
import { SubmissionPortalPanel } from "@/components/dashboard/pulse/SubmissionPortalPanel";
import { WebknotValuesPanel } from "@/components/dashboard/pulse/WebknotValuesPanel";
import { PulseScoringForm } from "@/components/dashboard/pulse/scoring/PulseScoringForm";
import { ContentCard } from "@/components/dashboard/ui/ContentCard";
import { cn } from "@/lib/utils";

export type SetupSection = "kpis" | "values" | "certifications" | "portal" | "scoring";

const SECTIONS: { id: SetupSection; label: string; hint: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "portal", label: "Review windows", hint: "Open and close Pulse month by month", icon: CalendarClock },
  { id: "kpis", label: "KPI definitions", hint: "By role, or for one person", icon: ListChecks },
  { id: "values", label: "Webknot values", hint: "Values, grouped by theme", icon: Heart },
  { id: "certifications", label: "Certifications", hint: "The catalog employees pick from", icon: Award },
  { id: "scoring", label: "Scoring", hint: "Weights, bonus points, promotion bar", icon: Gauge },
];

export function isSetupSection(value: string | null): value is SetupSection {
  return SECTIONS.some((s) => s.id === value);
}

/** Everything HR configures for Pulse, in one place: a menu on the left, the chosen section on the right.
 *  The section is kept in `?section=` (older `?tab=kpis`-style links land on the same section). */
export function PulseSetupPanel() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const fromSection = searchParams.get("section");
  const fromTab = searchParams.get("tab");
  const section: SetupSection = isSetupSection(fromSection) ? fromSection : isSetupSection(fromTab) ? fromTab : "portal";

  const open = (next: SetupSection) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "setup");
    params.set("section", next);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Pulse setup" className="rounded-2xl border border-wt-border bg-wt-surface-1 p-2 lg:sticky lg:top-4">
        <ul className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap">
          {SECTIONS.map(({ id, label, hint, icon: Icon }) => {
            const active = id === section;
            return (
              <li key={id} className="grow sm:grow-0">
                <button
                  type="button"
                  onClick={() => open(id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors",
                    active ? "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]" : "text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text"
                  )}
                >
                  <Icon className="mt-0.5 size-4 shrink-0" />
                  <span className="min-w-0">
                    <span className={cn("block text-sm font-medium", active ? "text-[var(--wt-brand)]" : "text-wt-text")}>{label}</span>
                    <span className="hidden text-[11px] leading-snug text-wt-text-faint lg:block">{hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0">
        {section === "kpis" ? (
          <KpiAssignment />
        ) : section === "values" ? (
          <WebknotValuesPanel />
        ) : section === "certifications" ? (
          <ContentCard className="p-5">
            <CertificationsPanel />
          </ContentCard>
        ) : section === "scoring" ? (
          <ContentCard className="p-5">
            <PulseScoringForm />
          </ContentCard>
        ) : (
          <SubmissionPortalPanel />
        )}
      </div>
    </div>
  );
}
