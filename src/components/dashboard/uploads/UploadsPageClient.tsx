"use client";

import { useState } from "react";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { SectionRail } from "@/components/dashboard/masters/SectionRail";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { AdminDataHub } from "@/components/dashboard/uploads/AdminDataHub";
import { ImportWorkspace } from "@/components/dashboard/uploads/ImportWorkspace";
import { BULK_IMPORTS, type ImportDefinition } from "@/constants/bulkImports";
import { UPLOAD_TABS, UPLOADS_COPY as COPY } from "@/constants/uploads";
import { useAuth } from "@/context/AuthContext";
import { useBulkImport } from "@/hooks/uploads/useBulkImport";
import { normalizeRoles } from "@/utils/roles";

interface ImportAreaProps {
  definition: ImportDefinition;
  definitions: readonly ImportDefinition[];
  onChoose: (id: string) => void;
}

/** Remounted per import type, so a file never carries over to another one. */
function ImportArea({ definition, definitions, onChoose }: ImportAreaProps) {
  const state = useBulkImport(definition, definitions.includes(definition));
  return (
    <div className="grid gap-4 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-6">
      {/* An import in progress must finish before another type is chosen. */}
      <SectionRail
        label={COPY.types}
        items={definitions.map((item) => ({ value: item.id, label: item.name, meta: item.adminOnly ? "Admin" : undefined }))}
        value={definition.id}
        disabled={state.busy}
        onChange={onChoose}
      />
      <ImportWorkspace definition={definition} state={state} />
    </div>
  );
}

export function UploadsPageClient() {
  const { user } = useAuth();
  const roles = normalizeRoles(user?.roles ?? []);
  const isAdmin = roles.includes("ROLE_ADMIN");
  // UI-only: the open tab and the chosen import type.
  const [tab, setTab] = useState("imports");
  const [typeId, setTypeId] = useState(BULK_IMPORTS[0].id);
  if (!isAdmin && !roles.includes("ROLE_HR")) return <AccessRestricted message={COPY.noAccess} />;

  const definitions = BULK_IMPORTS.filter((item) => !item.adminOnly || isAdmin);
  const definition = definitions.find((item) => item.id === typeId) ?? definitions[0];
  return (
    <DashboardPageShell>
      <PageHero title={COPY.title} description={COPY.description} />
      <PageTabs aria-label={COPY.title} items={UPLOAD_TABS} value={tab} onValueChange={setTab} />
      {tab === "manage" ? <AdminDataHub /> : <ImportArea key={definition.id} definition={definition} definitions={definitions} onChoose={setTypeId} />}
    </DashboardPageShell>
  );
}
