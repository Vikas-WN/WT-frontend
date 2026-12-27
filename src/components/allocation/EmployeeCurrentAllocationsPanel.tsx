"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DeallocateConfirm } from "@/components/dashboard/allocation/DeallocateConfirm";
import { PersonAllocationItem } from "@/components/dashboard/allocation/PersonAllocationItem";
import { hrmsService } from "@/services/hrms.service";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import type { AllocationItem } from "@/types/allocationView";
import { toAllocationItems } from "@/utils/allocationItems";
import { allocationRowId, isSystemProjectAllocationRow, parseEmployeeAllocationsResponse } from "@/utils/allocationList";
import { resolveAllocatedPercentFromRow } from "@/utils/allocationPercent";

export function EmployeeCurrentAllocationsPanel({
  email,
  onChanged,
}: {
  email: string;
  onChanged?: () => void | Promise<void>;
}) {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(false);
  const [deallocatingId, setDeallocatingId] = useState("");
  // UI state: the allocation waiting for "Deallocate?" to be confirmed.
  const [confirming, setConfirming] = useState<AllocationItem | null>(null);
  const cancelledRef = useRef(false);

  const loadAllocations = useCallback(async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setRows([]);
      return;
    }

    setLoading(true);
    try {
      const res = await hrmsService.getEmployeeAllocations({ userEmail: normalized });
      if (cancelledRef.current) return;
      const parsed = parseEmployeeAllocationsResponse(res.data ?? res);
      const allocations = (parsed?.allocations ?? []).filter(
        (row) => !isSystemProjectAllocationRow(row)
      );
      setRows(allocations);
    } catch (error) {
      if (cancelledRef.current) return;
      setRows([]);
      showErrorToast(
        error instanceof Error ? error.message : "Could not load current allocations."
      );
    } finally {
      if (!cancelledRef.current) {
        setLoading(false);
      }
    }
  }, [email]);

  useEffect(() => {
    cancelledRef.current = false;
    void loadAllocations();
    return () => {
      cancelledRef.current = true;
    };
  }, [loadAllocations]);

  const summary = useMemo(() => {
    const projectTotal = rows.reduce((sum, row) => {
      const pct = resolveAllocatedPercentFromRow(row);
      return pct != null && Number.isFinite(pct) ? sum + pct : sum;
    }, 0);
    return {
      projectCount: rows.length,
      projectTotal,
      benchTotal: Math.max(0, 100 - projectTotal),
    };
  }, [rows]);

  async function handleDeallocate(allocationId: string) {
    if (!allocationId || deallocatingId) return;
    setDeallocatingId(allocationId);
    try {
      await hrmsService.deleteAllocation(allocationId);
      showSuccessToast("Employee deallocated successfully.");
      await loadAllocations();
      await onChanged?.();
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : "Could not deallocate employee.");
    } finally {
      setDeallocatingId("");
    }
  }

  if (!email.trim()) return null;

  return (
    <div className="space-y-3 rounded-xl border border-wt-border bg-wt-surface-2/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-wt-text">Current project allocations</p>
          <p className="mt-1 text-xs text-wt-text-muted">
            Review active assignments before allocating to a new project. Freed capacity returns to
            the talent pool automatically after deallocation.
          </p>
        </div>
        <p className="text-xs text-wt-text-muted">
          Projects: {summary.projectTotal}% · Talent Pool: {summary.benchTotal}%
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-wt-text-muted">Loading current allocations…</p>
      ) : !rows.length ? (
        <p className="text-sm text-wt-text-muted">
          No active project allocations. This employee is fully in the talent pool (100%).
        </p>
      ) : (
        <ul className="space-y-3">
          {toAllocationItems(rows).map((item) => (
            <PersonAllocationItem key={item.id} item={item} highlighted={false} busy={Boolean(deallocatingId)} onDeallocate={() => setConfirming(item)} />
          ))}
        </ul>
      )}
      <DeallocateConfirm
        item={confirming}
        busy={Boolean(deallocatingId)}
        onCancel={() => setConfirming(null)}
        onConfirm={(row) => void handleDeallocate(allocationRowId(row))}
      />
    </div>
  );
}
