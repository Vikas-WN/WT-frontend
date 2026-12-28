import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { PROJECTS_COPY as COPY } from "@/constants/allocationView";
import { PROJECT_STATE_LABEL, PROJECT_STATE_TONE } from "@/constants/projectRecord";
import type { RecordColumn } from "@/types/recordTable";
import type { ProjectCard } from "@/utils/projectCards";
import type { ProjectSort, ProjectSortKey } from "@/utils/projectList";

const or = (value: string) => value || <span className="text-wt-text-muted">—</span>;

const columns = (onOpen: (code: string) => void): RecordColumn<ProjectCard>[] => [
  {
    key: "name",
    label: COPY.project,
    sortable: true,
    cell: (card) => (
      <>
        <button type="button" disabled={!card.code} aria-label={COPY.openProject(card.name || COPY.untitled)} onClick={() => onOpen(card.code)} className="block max-w-full truncate rounded-sm text-left font-medium text-wt-text hover:text-wt-brand hover:underline">
          {card.name || COPY.untitled}
        </button>
        <span className="block truncate text-xs font-normal text-wt-text-muted">{[card.code, card.type].filter(Boolean).join(" · ")}</span>
      </>
    ),
  },
  { key: "client", label: COPY.client, sortable: true, cell: (card) => or(card.client) },
  { key: "status", label: COPY.status, cell: (card) => <WtStatusBadge tone={PROJECT_STATE_TONE[card.state]}>{PROJECT_STATE_LABEL[card.state]}</WtStatusBadge> },
  { key: "end", label: COPY.time, sortable: true, wide: true, className: "w-72 max-w-none", cell: (card) => <AllocationTimeline start={card.start} end={card.end} timeline={card.timeline} className="md:min-w-64" /> },
  { key: "account", label: COPY.accountManager, cell: (card) => card.accountManager ? <WithFace name={card.accountManager} who={personKey({ email: card.accountManagerEmail })} size="xs">{card.accountManager}</WithFace> : or("") },
  { key: "delivery", label: COPY.deliveryManager, cell: (card) => card.deliveryManager ? <WithFace name={card.deliveryManager} size="xs">{card.deliveryManager}</WithFace> : or("") },
];

export function ProjectsTable({ cards, sort, onSort, onOpen }: { cards: readonly ProjectCard[]; sort: ProjectSort; onSort: (key: ProjectSortKey) => void; onOpen: (code: string) => void }) {
  return <RecordTable label={COPY.list} columns={columns(onOpen)} rows={cards} rowKey={(card, index) => card.code || String(index)} sort={sort} onSort={(key) => onSort(key as ProjectSortKey)} />;
}
