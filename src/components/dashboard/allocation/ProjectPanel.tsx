"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { ProjectPeople } from "@/components/dashboard/allocation/ProjectPeople";
import { ProjectSpace } from "@/components/dashboard/allocation/ProjectSpace";
import { OpportunitiesSection } from "@/components/dashboard/clients/OpportunitiesSection";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { OPPORTUNITIES_COPY, PROJECT_RECORD_COPY as COPY, PROJECT_STATE_LABEL, PROJECT_STATE_TONE } from "@/constants/projectRecord";
import { useProjectOpportunities } from "@/hooks/allocation/useProjectRecord";
import type { AllocationRecord } from "@/types/allocationView";
import { toProjectCard } from "@/utils/projectCards";
import { projectSelection } from "@/utils/projectSelection";

function ProjectRecord({ row, typeLabels }: { row: AllocationRecord; typeLabels: Record<string, string> }) {
  const card = toProjectCard(row, typeLabels);
  const { clientExternalId, opportunityIds } = projectSelection(row, card.type);
  const { query, linked, ofClient, integrationOff } = useProjectOpportunities(clientExternalId, opportunityIds);
  return (
    <div className="space-y-6">
      <DetailList
        columns={3}
        items={[
          { label: COPY.status, value: <WtStatusBadge tone={PROJECT_STATE_TONE[card.state]}>{PROJECT_STATE_LABEL[card.state]}</WtStatusBadge> },
          { label: COPY.client, value: card.client },
          { label: COPY.type, value: card.type },
          { label: COPY.accountManager, value: card.accountManager ? <WithFace name={card.accountManager} who={personKey({ email: card.accountManagerEmail })} size="xs">{card.accountManager}</WithFace> : null },
          { label: COPY.deliveryManager, value: card.deliveryManager ? <WithFace name={card.deliveryManager} size="xs">{card.deliveryManager}</WithFace> : null },
          { label: COPY.clientId, value: clientExternalId },
          { label: COPY.timeLeft, wide: true, value: <AllocationTimeline start={card.start} end={card.end} timeline={card.timeline} className="max-w-md" /> },
        ]}
      />
      <ProjectSpace projectCode={card.code} projectName={card.name} />
      <ProjectPeople code={card.code} projectName={card.name} />
      <OpportunitiesSection
        items={linked}
        hasClient={Boolean(clientExternalId)}
        noClient={OPPORTUNITIES_COPY.noClient}
        none={OPPORTUNITIES_COPY.noneLinked}
        integrationOff={integrationOff}
        loading={query.isLoading}
        refreshing={query.isFetching}
        failed={query.isError}
        count={OPPORTUNITIES_COPY.linkedCount(linked.length, ofClient.length)}
        onRefresh={() => void query.refetch()}
      />
    </div>
  );
}

/** One project beside the list: its facts, its people and its opportunities. */
export function ProjectPanel({ code, projects, typeLabels, loading, onClose }: { code: string; projects: readonly AllocationRecord[]; typeLabels: Record<string, string>; loading: boolean; onClose: () => void }) {
  const row = projects.find((project) => String(project.project_code ?? project.projectCode ?? "").trim().toUpperCase() === code.toUpperCase());
  const card = row ? toProjectCard(row, typeLabels) : null;
  return (
    <SidePanel open={Boolean(code) && !loading} onClose={onClose} width="xl" title={card?.name || code} description={card ? code : undefined}>
      {row ? <ProjectRecord key={code} row={row} typeLabels={typeLabels} /> : <EmptyState variant="inline" title={COPY.notFound} description={COPY.notFoundHint} />}
    </SidePanel>
  );
}
