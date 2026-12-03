"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Pencil, Plus, Search, Trash2, Undo2, UserRound } from "lucide-react";

import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
import { useWindowCandidates } from "@/hooks/pulse/usePulse";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { formatWeight } from "@/utils/kpiParameters";
import { weightNote, weightProblem, weightTotal } from "@/utils/pulse/personKpis";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import type { KpiDefinitionItem, PersonKpiSet, PersonKpiWritePayload } from "@/types/kpi";

const CARD = "rounded-2xl border border-wt-border bg-wt-surface-1";
const plain = (name: string) => name.split("|")[0].trim();

type Draft = { id: number | null; name: string; parameter: string; criteria: string; weight: string };
const EMPTY: Draft = { id: null, name: "", parameter: "", criteria: "", weight: "20" };

function KpiRow({ kpi, onEdit, onRemove }: { kpi: KpiDefinitionItem; onEdit?: () => void; onRemove?: () => void }) {
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <span className="min-w-0 flex-1">
        {kpi.parameter ? <span className="block text-xs font-medium text-wt-text-faint">{kpi.parameter}</span> : null}
        <span className="block text-sm font-medium text-wt-text">{kpi.kpi_name}</span>
        {kpi.evaluation_criteria ? <span className="mt-0.5 block text-xs leading-relaxed text-wt-text-muted">{kpi.evaluation_criteria}</span> : null}
      </span>
      <span className="shrink-0 rounded-full bg-wt-surface-3 px-2 py-0.5 text-xs font-medium tabular-nums text-wt-text-muted">{formatWeight(Number(kpi.weightage))}</span>
      {onEdit ? (
        <Button type="button" variant="ghost" size="xs" aria-label={`Edit ${kpi.kpi_name}`} onClick={onEdit}>
          <Pencil className="size-3.5" />
        </Button>
      ) : null}
      {onRemove ? (
        <Button type="button" variant="ghost" size="xs" aria-label={`Remove ${kpi.kpi_name}`} onClick={onRemove}>
          <Trash2 className="size-3.5" />
        </Button>
      ) : null}
    </li>
  );
}

/** One person's KPIs: their own set when they have one, otherwise a preview of what they get today. */
function PersonSet({ userId }: { userId: number }) {
  const client = useQueryClient();
  const key = [...PULSE_QUERY_KEYS.all, "person-kpis", userId] as const;
  const query = useQuery({ queryKey: key, queryFn: () => hrmsService.getPersonKpis(userId) });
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

  if (query.isLoading) return <SectionLoading label="" />;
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
      <div className={cn(CARD, "flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5")}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-wt-text">{name}</h3>
            <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", own ? "border-[var(--wt-brand)]/30 bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]" : "border-wt-border bg-wt-surface-2 text-wt-text-muted")}>
              {own ? "Own KPI set" : "Standard set"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-wt-text-muted">{[person.emp_id, person.department, person.designation].filter(Boolean).join(" · ") || person.email}</p>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-wt-text-muted">
            {own
              ? `${name} is rated on these instead of the band and department set.`
              : `${name} is rated on the standard set below. Add a KPI, or copy the set and change it, to give them their own.`}{" "}
            Changes apply to reviews not yet submitted, so make them before the window opens.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!own && standard.length > 0 ? (
            <Button type="button" variant="outline" size="sm" disabled={act.isPending} onClick={() => act.mutate({ go: () => hrmsService.copyStandardKpis(userId), done: `Copied ${standard.length} KPIs for ${name}.` })}>
              <Copy className="size-4" /> Copy standard set
            </Button>
          ) : null}
          {own ? (
            <Button type="button" variant="outline" size="sm" disabled={act.isPending} onClick={() => setReverting(true)}>
              <Undo2 className="size-4" /> Use standard set
            </Button>
          ) : null}
          <Button type="button" variant="brand" size="sm" onClick={() => setDraft(EMPTY)}>
            <Plus className="size-4" /> Add KPI
          </Button>
        </div>
      </div>

      {draft ? (
        <div className={cn(CARD, "space-y-3 border-[var(--wt-brand)]/40 p-4 sm:p-5")}>
          <h4 className="text-sm font-semibold text-wt-text">{draft.id == null ? "New KPI" : "Edit KPI"}</h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_7rem]">
            <InputField label="KPI name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} required />
            <InputField label="Parameter (optional)" value={draft.parameter} onChange={(v) => setDraft({ ...draft, parameter: v })} />
            <InputField label="Weight %" type="number" value={draft.weight} onChange={(v) => setDraft({ ...draft, weight: v })} required />
          </div>
          <TextAreaField label="What good looks like (optional)" value={draft.criteria} onChange={(v) => setDraft({ ...draft, criteria: v })} rows={2} maxLength={4000} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button type="button" variant="brand" size="sm" disabled={act.isPending} onClick={save}>
              {act.isPending ? "Saving…" : "Save KPI"}
            </Button>
          </div>
        </div>
      ) : null}

      {own ? (
        <div className={CARD}>
          <p className={cn("border-b border-wt-border px-4 py-2.5 text-xs font-medium", note.ok ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400")} aria-live="polite">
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
          <p className="border-b border-wt-border px-4 py-2.5 text-xs font-medium text-wt-text-muted">Standard set · {standard.length} KPIs</p>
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

/** KPIs for one named person (HR/Admin): search anyone, or open someone who already has their own set. */
export function PersonKpisPanel() {
  const [query, setQuery] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const debounced = useDebouncedValue(query, 300);
  const candidates = useWindowCandidates(debounced);
  const people = useQuery({ queryKey: [...PULSE_QUERY_KEYS.all, "person-kpis", "people"], queryFn: () => hrmsService.getPeopleWithKpis() });
  const searching = query.trim().length > 0;
  const pick = (id: number) => {
    setUserId(id);
    setQuery("");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className={cn(CARD, "space-y-3 p-3")} aria-label="People">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-wt-text-faint" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anyone by name or ID"
            aria-label="Search employees"
            className="h-10 w-full rounded-xl border border-wt-border bg-wt-surface-1 pl-9 pr-3 text-sm text-wt-text placeholder:text-wt-text-faint focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/40"
          />
        </div>
        <p className="px-1 text-xs font-semibold text-wt-text-muted">{searching ? "Search results" : "People with their own set"}</p>
        <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
          {searching ? (
            candidates.isLoading ? (
              <li className="px-2 py-3 text-sm text-wt-text-muted">Searching…</li>
            ) : (candidates.data ?? []).length === 0 ? (
              <li className="px-2 py-3 text-sm text-wt-text-muted">No one found.</li>
            ) : (
              (candidates.data ?? []).map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => pick(c.id)} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-wt-surface-2">
                    <span className="text-sm font-medium text-wt-text">{plain(c.name)}</span>
                    <span className="text-xs text-wt-text-muted">{[c.emp_id, c.email].filter(Boolean).join(" · ")}</span>
                  </button>
                </li>
              ))
            )
          ) : (people.data ?? []).length === 0 ? (
            <li className="px-2 py-3 text-sm text-wt-text-muted">{people.isLoading ? "Loading…" : "Nobody yet. Search for a person to start."}</li>
          ) : (
            (people.data ?? []).map((p) => (
              <li key={p.person.id}>
                <button
                  type="button"
                  onClick={() => pick(p.person.id)}
                  aria-current={p.person.id === userId ? "true" : undefined}
                  className={cn("flex w-full flex-col rounded-lg px-3 py-2 text-left", p.person.id === userId ? "bg-[var(--wt-brand-soft)]" : "hover:bg-wt-surface-2")}
                >
                  <span className="text-sm font-medium text-wt-text">{plain(p.person.name)}</span>
                  <span className="text-xs text-wt-text-muted">
                    {p.count} {p.count === 1 ? "KPI" : "KPIs"} · {formatWeight(Number(p.weight_total))}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </aside>
      <div className="min-w-0">
        {userId != null ? (
          <PersonSet key={userId} userId={userId} />
        ) : (
          <EmptyState icon={<UserRound className="size-6" aria-hidden />} title="Pick a person" description="Search for anyone, technical or not, to give them KPIs of their own." />
        )}
      </div>
    </div>
  );
}
