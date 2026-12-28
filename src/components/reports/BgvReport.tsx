"use client";

import { PersonCell } from "@/components/reports/parts/PersonCell";
import { useState } from "react";

import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { ReportTable } from "@/components/reports/parts/ReportTable";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { BGV_COPY as COPY, BGV_EMPLOYMENT, BGV_OVERALL, BGV_REFERENCE, FILTER_ALL, REPORT_COPY } from "@/constants/reports";
import { useBgvReport } from "@/hooks/reports/useHrReports";
import type { ReportColumn } from "@/hooks/reports/useReportTable";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { BgvFilters, BgvRow } from "@/types/reports";
import { formatUiStatusLabel } from "@/utils/statusLabel";

const NO_FILTERS: BgvFilters = { search: "", overall: FILTER_ALL, employment: FILTER_ALL, reference: FILTER_ALL };
const FIGURES = [COPY.allChecks, ...BGV_OVERALL.map(formatUiStatusLabel)];

const isNotApplicable = (value: string) => ["N/A", "NA"].includes(value.toUpperCase());

const COLUMNS: readonly ReportColumn<BgvRow>[] = [
  { key: "employee", label: COPY.person, value: (row) => row.employee, render: (row) => <PersonCell name={row.employee} email={row.email} /> },
  { key: "role", label: COPY.role, value: (row) => row.role },
  { key: "consent", label: COPY.consent, value: (row) => (row.consent ? COPY.consentYes : COPY.consentNo) },
  { key: "identity", label: COPY.identity, value: (row) => row.identity, render: (row) => (row.identity ? formatUiStatusLabel(row.identity) : "—") },
  { key: "employment", label: COPY.employment, value: (row) => row.employment, render: (row) => isNotApplicable(row.employment) ? COPY.notApplicable : <RequestStatusBadge status={row.employment} /> },
  { key: "overall", label: COPY.overall, value: (row) => row.overall_status, render: (row) => <RequestStatusBadge status={row.overall_status} /> },
];

const options = (allLabel: string, values: readonly string[]) => [{ value: FILTER_ALL, label: allLabel }, ...values.map((value) => ({ value, label: isNotApplicable(value) ? COPY.notApplicable : formatUiStatusLabel(value) }))];

/** Where each background check stands. The server filters. */
export function BgvReport() {
  const { hasHrAccess } = useDashboardAccess();
  // UI state: the filters of the list.
  const [filters, setFilters] = useState<BgvFilters>(NO_FILTERS);
  const search = useSearchTerm(filters.search);
  // Everyone, for the figures: they stay the same whatever the list below is narrowed to.
  const all = useBgvReport(NO_FILTERS, hasHrAccess);
  const query = useBgvReport({ ...filters, search }, hasHrAccess);
  const set = (part: Partial<BgvFilters>) => setFilters((current) => ({ ...current, ...part }));
  const choice = (key: "overall" | "employment" | "reference") => (value: string) => set({ [key]: value || FILTER_ALL });
  const active = [filters.overall, filters.employment, filters.reference].filter((value) => value !== FILTER_ALL).length;
  const figure = (id: string, label: string, value: number) => ({ id, label, value, selected: filters.overall === id, onSelect: () => set({ overall: id }) });

  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={() => void Promise.all([all.refetch(), query.refetch()])} refreshing={query.isFetching} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <ReportState query={query} figures={FIGURES}>
        {(rows) => (
          <>
            <SummaryStrip
              label={COPY.summary}
              loading={all.isPending}
              items={[
                figure(FILTER_ALL, COPY.allChecks, all.data?.length ?? 0),
                ...BGV_OVERALL.map((status) => figure(status, formatUiStatusLabel(status), all.data?.filter((row) => row.overall_status.toUpperCase() === status).length ?? 0)),
              ]}
            />
            <ReportTable
              label={COPY.title}
              columns={COLUMNS}
              rows={rows}
              rowKey={(row, i) => `${row.employee}-${i}`}
              sort={{ key: "employee", direction: "asc" }}
              empty={{ title: COPY.empty, hint: COPY.emptyHint }}
              onClearFilters={active || filters.search.trim() ? () => setFilters(NO_FILTERS) : undefined}
              toolbar={
                <ListToolbar
                  search={<SearchInput id="bgv-search" value={filters.search} onChange={(value) => set({ search: value })} placeholder={COPY.search} aria-label={COPY.search} />}
                  filters={
                    <>
                      <ToolbarFilterSelect id="bgv-overall" className="w-full sm:w-56 min-w-0" aria-label={COPY.overall} value={filters.overall} onChange={choice("overall")} options={options(COPY.allOverall, BGV_OVERALL)} />
                      <ToolbarFilterSelect id="bgv-employment" className="w-full sm:w-56 min-w-0" aria-label={COPY.employment} value={filters.employment} onChange={choice("employment")} options={options(COPY.allEmployment, BGV_EMPLOYMENT)} />
                      <ToolbarFilterSelect id="bgv-reference" className="w-full sm:w-56 min-w-0" aria-label={COPY.reference} value={filters.reference} onChange={choice("reference")} options={options(COPY.allReference, BGV_REFERENCE)} />
                    </>
                  }
                  activeFilters={active}
                  count={COPY.checks(rows.length)}
                />
              }
            />
          </>
        )}
      </ReportState>
    </ReportPage>
  );
}
