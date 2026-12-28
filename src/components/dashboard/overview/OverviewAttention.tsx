import Link from "next/link";

import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { OVERVIEW_COPY as COPY, OVERVIEW_ENDING_DAYS } from "@/constants/overview";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { OverviewOrganisation } from "@/hooks/dashboard/useOverview";

interface AttentionRow {
  key: string;
  title: string;
  detail?: string;
  href: string;
  action: string;
}

// "COMPLETED" occurs in older records; the form now writes "CLEAR".
const BGV_DONE = ["CLEAR", "COMPLETED"];
const BGV_FLAGGED = "FLAGGED";

/** Only what is not zero, most urgent first. */
function attentionRows({ approvals, bgv, lop, bench, ending }: OverviewOrganisation): AttentionRow[] {
  const rows: AttentionRow[] = [];
  const checks = (bgv.data ?? []).map((row) => row.overall_status.toUpperCase());
  const flagged = checks.filter((status) => status === BGV_FLAGGED).length;
  const unfinished = checks.filter((status) => !BGV_DONE.includes(status) && status !== BGV_FLAGGED).length;
  const onBench = (bench.data ?? []).filter((person) => !person.investment);
  const longest = Math.max(0, ...onBench.map((person) => person.days ?? 0));

  if (approvals.count) rows.push({ key: "approvals", title: COPY.approvals(approvals.count), href: DASHBOARD_ROUTES["leave-team"], action: COPY.approvalsAction });
  if (flagged) rows.push({ key: "flagged", title: COPY.flagged(flagged), href: DASHBOARD_ROUTES["reports-section-7"], action: COPY.bgvAction });
  if (ending.data) rows.push({ key: "ending", title: COPY.ending(ending.data, OVERVIEW_ENDING_DAYS), href: DASHBOARD_ROUTES.allocation, action: COPY.endingAction });
  if (onBench.length) rows.push({ key: "bench", title: COPY.bench(onBench.length), detail: longest ? COPY.benchDetail(longest) : undefined, href: DASHBOARD_ROUTES["reports-bench"], action: COPY.benchAction });
  if (lop.data?.total_employees) rows.push({ key: "lop", title: COPY.lop(lop.data.total_employees, lop.data.month_label), detail: COPY.lopDetail(lop.data.total_lop_days), href: DASHBOARD_ROUTES["reports-lop"], action: COPY.lopAction });
  if (unfinished) rows.push({ key: "bgv", title: COPY.bgv(unfinished), href: DASHBOARD_ROUTES["reports-section-7"], action: COPY.bgvAction });
  return rows;
}

/** The exceptions, one line each with where to deal with them. */
export function OverviewAttention({ organisation, isHr }: { organisation: OverviewOrganisation; isHr: boolean }) {
  const { approvals, bgv, lop, bench, ending } = organisation;
  const loading = approvals.status === "loading" || bgv.isPending || lop.isPending || ending.isPending || (isHr && bench.isPending);
  const failed = approvals.status === "error" || bgv.isError || lop.isError || ending.isError || (isHr && bench.isError);
  const rows = attentionRows(organisation);

  return (
    <section aria-labelledby="overview-attention" aria-busy={loading || undefined} className="wt-list-workspace">
      <header className="wt-list-heading"><h2 id="overview-attention" className="text-base font-semibold text-wt-text">{COPY.attention}</h2></header>
      {loading ? (
        <TableRowsSkeleton rows={4} columns={2} />
      ) : rows.length ? (
        <ul className="divide-y divide-wt-border">
          {rows.map(({ key, title, detail, href, action }) => (
            <li key={key} className="flex items-center justify-between gap-3 px-4 py-2">
              <p className="min-w-0 text-sm text-wt-text"><span className="font-medium">{title}</span>{detail ? <span className="ml-2 text-wt-text-muted">{detail}</span> : null}</p>
              <Button size="sm" variant="outline" className="shrink-0" nativeButton={false} aria-label={`${action}: ${title}`} render={<Link href={href} />}>{action}</Button>
            </li>
          ))}
        </ul>
      ) : failed ? null : (
        <p className="px-4 py-3 text-sm text-wt-text-muted">{COPY.attentionNone}</p>
      )}
      {failed && !loading ? <p role="status" className="border-t border-wt-border px-4 py-2 text-sm text-wt-text-muted">{COPY.attentionPartial}</p> : null}
    </section>
  );
}
