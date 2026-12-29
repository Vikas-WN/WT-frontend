import { ApiDateField, SelectField } from "@/components/dashboard/ui/forms";
import { CLIENT_PEOPLE_COPY as COPY } from "@/constants/clientPeople";
import type { ClientPeople } from "@/types/clientPeople";

export interface AllocationDraft {
  project: string;
  start: string;
  end: string;
}

interface Props {
  draft: AllocationDraft;
  onChange: (draft: AllocationDraft) => void;
  projects: ClientPeople["projects"];
  /** The project is settled: only its dates change. */
  fixed?: boolean;
}

/** A project of the person's own company, and from when until when. */
export function AllocationFields({ draft, onChange, projects, fixed = false }: Props) {
  return (
    <div className="space-y-3">
      {fixed ? null : <SelectField label={COPY.project} required value={draft.project} placeholder={projects.length ? COPY.pickProject : COPY.noProjectsToPick} disabled={projects.length === 0} onChange={(project) => onChange({ ...draft, project })} options={projects.map((one) => ({ value: String(one.project_id), label: one.project_name }))} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <ApiDateField label={COPY.start} required value={draft.start} max={draft.end || undefined} onChange={(start) => onChange({ ...draft, start })} />
        <ApiDateField label={COPY.end} value={draft.end} min={draft.start || undefined} onChange={(end) => onChange({ ...draft, end })} />
      </div>
      <p className="text-xs text-wt-text-muted">{COPY.endHint}</p>
    </div>
  );
}
