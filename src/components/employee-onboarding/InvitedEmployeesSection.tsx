"use client";

import { ApiDateField } from "@/components/dashboard/ui/forms";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { InvitedEmployeesTable } from "@/components/employee-onboarding/InvitedEmployeesTable";
import { Button } from "@/components/ui/button";
import { INVITED_COPY as COPY, invitedCountLabel } from "@/constants/onboarding";
import type { InvitedEmployees } from "@/hooks/onboarding/useInvitedEmployees";

function InvitedList({ invited }: { invited: InvitedEmployees }) {
  if (invited.loading) return <TableRowsSkeleton rows={8} columns={8} />;
  if (invited.failed) return <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={invited.refetch}>{COPY.retry}</Button>} />;
  if (invited.rows.length) return <InvitedEmployeesTable key={invited.term} rows={invited.rows} />;
  if (invited.total) return <EmptyState title={COPY.noMatch} action={<Button variant="outline" onClick={() => invited.setSearch("")}>{COPY.clearSearch}</Button>} />;
  return <EmptyState title={COPY.empty} description={COPY.emptyHint} />;
}

/** Everyone HR invited in a period, and a way to send the invite again. */
export function InvitedEmployeesSection({ invited }: { invited: InvitedEmployees }) {
  const { total, awaiting, draft, setDraft, range, served, refreshing } = invited;
  return (
    <section aria-labelledby="invited-heading" className="min-w-0 space-y-3">
      <div>
        <h2 id="invited-heading" className="text-lg font-semibold text-wt-text">{COPY.title}</h2>
        <p className="text-sm text-wt-text-muted">Invited between {range.from} and {range.to}.</p>
      </div>
      <SummaryStrip
        label={COPY.stripLabel}
        loading={invited.loading}
        items={[
          { id: "invited", label: COPY.invited, value: total },
          { id: "awaiting", label: COPY.awaiting, value: awaiting, tone: awaiting ? "warning" : undefined },
          { id: "moved", label: COPY.movedOn, value: total - awaiting },
        ]}
      />
      <div className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="invited-employees-search" value={invited.search} onChange={invited.setSearch} placeholder={COPY.search} aria-label={COPY.searchLabel} />}
          filters={
            <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); invited.apply(); }}>
              <ApiDateField label={COPY.from} value={draft.from} onChange={(from) => setDraft({ from })} className="w-40" />
              <ApiDateField label={COPY.to} value={draft.to} onChange={(to) => setDraft({ to })} className="w-40" />
              <Button type="submit" variant="outline" disabled={refreshing}>{COPY.apply}</Button>
              <Button type="button" variant="ghost" disabled={refreshing} onClick={invited.showLastWeek}>{COPY.lastWeek}</Button>
            </form>
          }
          count={invited.loading ? undefined : invitedCountLabel(invited.rows.length)}
          actions={<RefreshIconButton onClick={invited.refetch} loading={refreshing} label={COPY.refresh} />}
        />
        {served ? (
          <p role="status" className="border-b border-wt-border px-4 py-2 text-xs text-wt-warning">
            The server only sent invites from {served.from} to {served.to}, so older ones may be missing here.
          </p>
        ) : null}
        <div aria-busy={refreshing}><InvitedList invited={invited} /></div>
      </div>
    </section>
  );
}
