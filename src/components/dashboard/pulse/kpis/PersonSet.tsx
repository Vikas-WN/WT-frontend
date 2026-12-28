"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Plus, Undo2 } from "lucide-react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { RowActions } from "@/components/dashboard/pulse/shared/RowActions";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import type { KpiDefinitionItem, PersonKpiSet, PersonKpiWritePayload } from "@/types/kpi";
import { formatWeight } from "@/utils/kpiParameters";
import { plainName as plain } from "@/utils/pulse/plainName";
import { weightNote, weightProblem, weightTotal } from "@/utils/pulse/personKpis";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const CARD = "overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1";

type Draft = { id: number | null; name: string; parameter: string; criteria: string; weight: string };
const EMPTY: Draft = { id: null, name: "", parameter: "", criteria: "", weight: "20" };

function KpiRow({ kpi, onEdit, onRemove }: { kpi: KpiDefinitionItem; onEdit?: () => void; onRemove?: () => void }) {
  return (
    <li className="flex items-start gap-3 px-4 py-2">
      <span className="w-11 shrink-0 pt-0.5 text-sm font-medium tabular-nums text-wt-text-muted">{formatWeight(Number(kpi.weightage))}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-wt-text">{kpi.kpi_name}</span>
        {kpi.parameter ? <span className="block text-xs text-wt-text-muted">{kpi.parameter}</span> : null}
        {kpi.evaluation_criteria ? <span className="block max-w-[84ch] text-xs text-wt-text-muted">{kpi.evaluation_criteria}</span> : null}
      </span>
      {onEdit || onRemove ? <RowActions name={kpi.kpi_name} onEdit={onEdit} onDelete={onRemove} deleteLabel="Remove" /> : null}
    </li>
  );
}

/** One person's KPIs: their own set when they have one, otherwise a preview of what they get today. */
export function PersonSet({ userId }: { userId: number }) {
  const client = useQueryClient();
  const key = [...PULSE_QUERY_KEYS.all, "person-kpis", userId] as const;
  const query = useQuery({ queryKey: key, queryFn: () => hrmsService.getPersonKpis(userId) });
  // The KPI being added or changed, and the two questions.
  const [draft, setDraft] = useState<Draft | null>(null);
  const [removing, setRemoving] = useState<KpiDefinitionItem | null>(null);
  const [reverting, setReverting] = useState(false);

  const act = useMutation({
    mutationFn: async (run: { go: () => Promise<unknown>; done: string }) => {
      await run.go();
      return run.done;
    },
    onSuccess: (done) => {
      notifySuccess(done);
      setDraft(null);
      setRemoving(null);
      setReverting(false);
      void client.invalidateQueries({ queryKey: PULSE_QUERY_KEYS.all });
    },
    onError: (error) => notifyError(toUserFriendlyApiErrorMessage(error, error instanceof Error ? error.message : "Couldn't save the KPIs.")),
  });

  if (query.isLoading) return <TableRowsSkeleton rows={5} columns={2} />;
  if (query.isError || !query.data) return <LoadFailed what="this person's KPIs" onRetry={() => void query.refetch()} />;
  const set: PersonKpiSet = query.data;
  const { person, personal, standard } = set;
  const name = plain(person.name);
  const own = personal.length > 0;
  const note = weightNote(weightTotal(personal));

  const save = () => {
    if (!draft) return;
    if (!draft.name.trim()) return notifyError("KPI name is required.");
    const problem = weightProblem(draft.weight);
    if (problem) return notifyError(problem);
    const payload: PersonKpiWritePayload = {
      kpi_name: draft.name.trim(),
      parameter: draft.parameter.trim() || null,
      evaluation_criteria: draft.criteria.trim() || null,
      weightage: Number(draft.weight),
    };
    const id = draft.id;
    act.mutate({
      go: () => (id == null ? hrmsService.addPersonKpi(userId, payload) : hrmsService.updateKpiDefinition(id, { ...payload, parameter: payload.parameter ?? "", evaluation_criteria: payload.evaluation_criteria ?? "" })),
      done: id == null ? `KPI added for ${name}.` : "KPI updated.",
    });
  };

  return (
    <div className="space-y-4">
      <SectionHeading
        title={<span className="inline-flex flex-wrap items-center gap-2"><PersonFace name={name} who={personKey({ email: person.email })} />{name}<WtStatusBadge tone={own ? "info" : "neutral"}>{own ? "Own KPI set" : "Standard set"}</WtStatusBadge></span>}
        description={
          <>
            <span className="block">{[person.emp_id, person.department, person.designation].filter(Boolean).join(" · ") || person.email}</span>
            {own ? `${name} is rated on these instead of the band and department set. ` : `${name} is rated on the standard set below. Add a KPI, or copy the set and change it, to give them their own. `}
            Changes apply to reviews not yet submitted, so make them before the window opens.
          </>
        }
        actions={
          <>
            {!own && standard.length > 0 ? <Button type="button" variant="outline" disabled={act.isPending} onClick={() => act.mutate({ go: () => hrmsService.copyStandardKpis(userId), done: `Copied ${standard.length} KPIs for ${name}.` })}><Copy aria-hidden />Copy standard set</Button> : null}
            {own ? <Button type="button" variant="outline" disabled={act.isPending} onClick={() => setReverting(true)}><Undo2 aria-hidden />Use standard set</Button> : null}
            <Button type="button" onClick={() => setDraft(EMPTY)}><Plus aria-hidden />Add KPI</Button>
          </>
        }
      />

      <WtFormDialog open={draft != null} title={draft?.id == null ? "Add KPI" : "Edit KPI"} description={`For ${name} only.`} onClose={() => { if (!act.isPending) setDraft(null); }} onSubmit={save} submitLabel="Save KPI" loading={act.isPending}>
        {draft ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
              <InputField label="KPI name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} required />
              <InputField label="Weight %" type="number" value={draft.weight} onChange={(v) => setDraft({ ...draft, weight: v })} required />
            </div>
            <InputField label="Parameter (optional)" value={draft.parameter} onChange={(v) => setDraft({ ...draft, parameter: v })} />
            <TextAreaField label="What good looks like (optional)" value={draft.criteria} onChange={(v) => setDraft({ ...draft, criteria: v })} rows={3} maxLength={4000} />
          </div>
        ) : null}
      </WtFormDialog>

      {own ? (
        <div className={CARD}>
          <p className={cn("border-b border-wt-border px-4 py-2.5 text-sm font-medium", note.ok ? "text-wt-success" : "text-wt-warning")} aria-live="polite">
            {note.text}
          </p>
          <ul className="divide-y divide-wt-border">
            {personal.map((kpi) => (
              <KpiRow
                key={kpi.id}
                kpi={kpi}
                onEdit={() => setDraft({ id: kpi.id, name: kpi.kpi_name, parameter: kpi.parameter ?? "", criteria: kpi.evaluation_criteria ?? "", weight: String(kpi.weightage) })}
                onRemove={() => setRemoving(kpi)}
              />
            ))}
          </ul>
        </div>
      ) : standard.length > 0 ? (
        <div className={CARD}>
          <p className="border-b border-wt-border px-4 py-2.5 text-sm font-medium text-wt-text-muted">Standard set, {standard.length} KPIs</p>
          <ul className="divide-y divide-wt-border">
            {standard.map((kpi) => (
              <KpiRow key={kpi.id} kpi={kpi} />
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState title="No KPIs for this person yet" description="There is no standard set for their band and department. Add their KPIs here." />
      )}

      <ConfirmDialog
        open={removing != null}
        title="Remove this KPI?"
        description={removing ? `"${removing.kpi_name}" leaves ${name}'s set. Months already rated against it keep it.${personal.length === 1 ? ` This is their last one, so they go back to the standard set.` : ""}` : undefined}
        confirmLabel="Remove"
        tone="danger"
        loading={act.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => removing && act.mutate({ go: () => hrmsService.deleteKpiDefinition(removing.id), done: "KPI removed." })}
      />
      <ConfirmDialog
        open={reverting}
        title={`Put ${name} back on the standard set?`}
        description="Their own KPIs are switched off. Months already rated against them keep them."
        confirmLabel="Use standard set"
        loading={act.isPending}
        onCancel={() => setReverting(false)}
        onConfirm={() => act.mutate({ go: () => hrmsService.revertPersonKpis(userId), done: `${name} is back on the standard set.` })}
      />
    </div>
  );
}
