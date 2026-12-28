"use client";

import { useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { RoleAccessForm } from "@/components/dashboard/masters/RoleAccessForm";
import { SectionRail } from "@/components/dashboard/masters/SectionRail";
import { CertificationsPanel } from "@/components/dashboard/pulse/CertificationsPanel";
import { KpiDefinitionsPanel } from "@/components/dashboard/pulse/KpiDefinitionsPanel";
import { SubmissionPortalPanel } from "@/components/dashboard/pulse/SubmissionPortalPanel";
import { WebknotValuesPanel } from "@/components/dashboard/pulse/WebknotValuesPanel";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { AdminDataHub } from "@/components/dashboard/uploads/AdminDataHub";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { MASTER_SECTIONS, MASTERS_COPY as COPY, type MasterSection } from "@/constants/uploads";
import { useAuth } from "@/context/AuthContext";
import { normalizeRoles } from "@/utils/roles";

function SectionContent({ section }: { section: MasterSection }) {
  switch (section) {
    case "organization":
      return (
        <div className="space-y-3">
          <p className="max-w-[84ch] text-sm text-wt-text-muted">{COPY.organizationHint}</p>
          <AdminDataHub current="masters" />
        </div>
      );
    case "kpis": return <KpiDefinitionsPanel />;
    case "values": return <WebknotValuesPanel />;
    case "certifications": return <CertificationsPanel />;
    case "windows": return <SubmissionPortalPanel />;
    case "access": return <RoleAccessForm />;
  }
}

export function MastersPageClient() {
  const { user } = useAuth();
  const roles = normalizeRoles(user?.roles ?? []);
  // UI-only: which list is open.
  const [section, setSection] = useState<MasterSection>("organization");
  if (!roles.includes("ROLE_HR") && !roles.includes("ROLE_ADMIN")) return <AccessRestricted message={COPY.noAccess} />;

  return (
    <DashboardPageShell>
      <PageHero
        title={COPY.title}
        description={COPY.description}
        action={<Button variant="outline" nativeButton={false} render={<Link href={DASHBOARD_ROUTES.uploads} />}><Upload aria-hidden />{COPY.imports}</Button>}
      />
      <div className="grid gap-4 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-6">
        <SectionRail label={COPY.rail} items={MASTER_SECTIONS} value={section} onChange={(next) => setSection(next as MasterSection)} />
        <div className="min-w-0"><SectionContent section={section} /></div>
      </div>
    </DashboardPageShell>
  );
}
