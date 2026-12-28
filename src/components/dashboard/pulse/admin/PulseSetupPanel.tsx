"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { SectionRail } from "@/components/dashboard/masters/SectionRail";
import { CertificationsPanel } from "@/components/dashboard/pulse/CertificationsPanel";
import { KpiAssignment } from "@/components/dashboard/pulse/KpiAssignment";
import { SubmissionPortalPanel } from "@/components/dashboard/pulse/SubmissionPortalPanel";
import { WebknotValuesPanel } from "@/components/dashboard/pulse/WebknotValuesPanel";
import { PulseScoringForm } from "@/components/dashboard/pulse/scoring/PulseScoringForm";

export type SetupSection = "kpis" | "values" | "certifications" | "portal" | "scoring";

const SECTIONS: { value: SetupSection; label: string }[] = [
  { value: "portal", label: "Review windows" },
  { value: "kpis", label: "KPI definitions" },
  { value: "values", label: "Webknot values" },
  { value: "certifications", label: "Certifications" },
  { value: "scoring", label: "Scoring" },
];

export function isSetupSection(value: string | null): value is SetupSection {
  return SECTIONS.some((s) => s.value === value);
}

function SetupContent({ section }: { section: SetupSection }) {
  switch (section) {
    case "kpis": return <KpiAssignment />;
    case "values": return <WebknotValuesPanel />;
    case "certifications": return <CertificationsPanel />;
    case "scoring": return <PulseScoringForm />;
    case "portal": return <SubmissionPortalPanel />;
  }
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

  const open = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "setup");
    params.set("section", next);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-6">
      <SectionRail label="Pulse setup" items={SECTIONS} value={section} onChange={open} />
      <div className="min-w-0"><SetupContent section={section} /></div>
    </div>
  );
}
