"use client";

import { useMemo, useState } from "react";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ALLOCATION_HISTORY_COPY, ALLOCATION_VIEW_OPTIONS } from "@/constants/allocationHistory";
import { isEditableAllocationRow, isListedAllocationRowInEffect, isTalentPoolBenchRow, withTalentPoolLabel, type AllocationListView } from "@/utils/allocationList";
import { IconPencil, IconTrash } from "@/components/dashboard/ui/icons";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { WorkspaceRecord } from "@/types/workspaceTable";

import { DataTable } from "@/components/dashboard/ui/DataTable";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { DatePicker } from "@/components/ui/date-picker";
import { SelectField } from "@/components/dashboard/ui/forms";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { ALL_FILTER, PEOPLE_ALLOCATIONS_COPY as COPY, PEOPLE_ALLOCATION_COLUMNS, PEOPLE_ALLOCATION_STATUS_FILTER_OPTIONS, PEOPLE_ALLOCATION_TYPE_FILTER_OPTIONS } from "@/constants/peopleAllocations";
import { usePeopleAllocations } from "@/hooks/allocation/usePeopleAllocations";
import { cn } from "@/lib/utils";

/** Every employee allocation in one list, with End date, Status, Allocation type, Project and Client filters. */
export function PeopleAllocationsPanel({
  allocations,
  projects,
  loading,
  error,
  busy = false,
  onEdit,
  onDeallocate,
  onAllocate,
}: {
  allocations: readonly Record<string, unknown>[];
  projects: readonly Record<string, unknown>[];
  loading: boolean;
  error: string | null;
  /** An allocation action is running: the row options wait. */
  busy?: boolean;
  /** Row options; without them the table stays read-only. */
  onEdit?: (row: Record<string, unknown>) => void;
  onDeallocate?: (row: Record<string, unknown>) => void;
  /** For a talent-pool row: allocate the person to a project. */
  onAllocate?: (row: Record<string, unknown>) => void;
}) {
  // Current allocations (incl. the talent pool) vs. history: ended, deallocated, and people who have left.
  const [listView, setListView] = useState<AllocationListView>("current");
  const listed = useMemo(
    () => allocations.filter((row) => isListedAllocationRowInEffect(row, listView)).map(withTalentPoolLabel),
    [allocations, listView]
  );
  const view = usePeopleAllocations(listed, projects);
  // The table shows simplified rows; the options act on the original allocation record (all of its fields).
  const originalById = useMemo(
    () => new Map(listed.map((row) => [String(row.id ?? row.allocation_id ?? row.allocationId ?? ""), row])),
    [listed]
  );
  // The allocation waiting for "Deallocate?" to be confirmed; null when the dialog is closed.
  const [confirming, setConfirming] = useState<Record<string, unknown> | null>(null);
  const nameOf = (row: Record<string, unknown>) => String(row.employee_name ?? row.employeeName ?? row.name ?? "this person");
  const projectOf = (row: Record<string, unknown>) => String(row.project_name ?? row.projectName ?? row.project_code ?? "the project");
  const hasActions = Boolean(onEdit || onDeallocate || onAllocate);
  const rowActions = (shown: WorkspaceRecord) => {
    const row = originalById.get(String(shown.id ?? ""));
    if (!row) return null;
    if (isTalentPoolBenchRow(row)) {
      return onAllocate ? (
        <Button type="button" variant="outline" size="xs" disabled={busy} onClick={() => onAllocate(row)}>
          {COPY.allocate}
        </Button>
      ) : null;
    }
    const editable = isEditableAllocationRow(row);
    return (
      <>
        {onEdit ? (
          <Button
            type="button"
            variant="brand"
            size="icon-sm"
            aria-label={COPY.edit(nameOf(row))}
            title={editable ? COPY.edit(nameOf(row)) : COPY.superseded}
            disabled={busy || !editable}
            onClick={() => onEdit(row)}
          >
            <IconPencil />
          </Button>
        ) : null}
        {onDeallocate ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-wt-text-muted hover:bg-rose-500/10 hover:text-rose-600"
            aria-label={COPY.deallocate(nameOf(row))}
            title={editable ? COPY.deallocate(nameOf(row)) : COPY.superseded}
            disabled={busy || !editable}
            onClick={() => setConfirming(row)}
          >
            <IconTrash />
          </Button>
        ) : null}
      </>
    );
  };
  const withAll = (options: Array<{ value: string; label: string }>) => [{ value: ALL_FILTER, label: COPY.all }, ...options];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">{COPY.title}</h3>
          <p className="text-sm text-wt-text-muted">
            {listView === "history" ? ALLOCATION_HISTORY_COPY.historyHint : null}
            {COPY.description}
          </p>
        </div>
        <SegmentedTabs
          value={listView}
          onChange={(v) => setListView(v as AllocationListView)}
          options={ALLOCATION_VIEW_OPTIONS}
          label={ALLOCATION_HISTORY_COPY.viewLabel}
        />
      </div>

      <div className="rounded-xl border border-wt-border bg-wt-surface-1 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-4">
            <SearchInput
              id="people-allocations-search"
              value={view.filters.search}
              onChange={(value) => view.setFilter("search", value)}
              placeholder={COPY.searchPlaceholder}
              aria-label={COPY.searchLabel}
            />
          </div>
          <DatePicker label={COPY.endFrom} value={view.filters.endFrom} onChange={(value) => view.setFilter("endFrom", value)} />
          <DatePicker label={COPY.endTo} value={view.filters.endTo} onChange={(value) => view.setFilter("endTo", value)} />
          <SelectField label={COPY.status} value={view.filters.status} options={PEOPLE_ALLOCATION_STATUS_FILTER_OPTIONS} onChange={(value) => view.setFilter("status", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <SelectField label={COPY.type} value={view.filters.type} options={PEOPLE_ALLOCATION_TYPE_FILTER_OPTIONS} onChange={(value) => view.setFilter("type", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <SelectField label={COPY.project} value={view.filters.project} options={withAll(view.projectOptions)} onChange={(value) => view.setFilter("project", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <SelectField label={COPY.client} value={view.filters.client} options={withAll(view.clientOptions)} onChange={(value) => view.setFilter("client", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-sm text-wt-text-muted">
          <span aria-live="polite">{COPY.count(view.rows.length, view.total)}</span>
          <Button type="button" variant="ghost" size="sm" onClick={view.clear} disabled={!view.isFiltered} className={cn(!view.isFiltered && "invisible")}>
            {COPY.clear}
          </Button>
        </div>
      </div>

      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      {loading && view.total === 0 ? (
        <SectionLoading label="Loading allocations…" />
      ) : (
        <DataTable
          columns={[...PEOPLE_ALLOCATION_COLUMNS]}
          rows={view.rows.map((row) => ({ ...row }))}
          emptyLabel={COPY.empty}
          pageSize={25}
          resetPaginationKeys={[JSON.stringify(view.filters), listView]}
          rowActions={hasActions && listView === "current" ? rowActions : undefined}
          rowActionsLabel={COPY.actions}
        />
      )}
      <ConfirmDialog
        open={confirming !== null}
        tone="danger"
        title={confirming ? COPY.confirmDeallocateTitle(nameOf(confirming), projectOf(confirming)) : ""}
        description={COPY.confirmDeallocateBody}
        confirmLabel={COPY.confirmDeallocate}
        loading={busy}
        onCancel={() => setConfirming(null)}
        onConfirm={() => {
          if (confirming && onDeallocate) onDeallocate(confirming);
          setConfirming(null);
        }}
      />
    </div>
  );
}
