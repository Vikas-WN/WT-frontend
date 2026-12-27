"use client";

import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";

import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { PersonAvatar } from "@/components/dashboard/allocation/PersonAvatar";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { ALLOCATE_COPY as COPY, ALLOCATION_COPY, PERSON_COPY } from "@/constants/allocationView";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";

/** Where an allocation starts: the three steps, and the people who have time for one. */
export function AllocateView({ available, loading, failed, onStart, onAllocate }: { available: readonly AllocationItem[]; loading: boolean; failed: boolean; onStart: () => void; onAllocate: (row: AllocationRecord) => void }) {
  return (
    <div className="space-y-8">
      <section className="wt-alloc-hero rounded-2xl border border-wt-border p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-[family-name:var(--font-brand)] text-xl font-semibold tracking-tight text-wt-text">{COPY.title}</h3>
            <p className="mt-1 text-sm text-wt-text-muted">{COPY.description}</p>
          </div>
          <Button type="button" variant="brand" onClick={onStart}>
            <UserPlus className="size-4" aria-hidden />
            {COPY.action}
          </Button>
        </div>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {COPY.steps.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-wt-brand-soft text-xs font-semibold text-wt-brand">{index + 1}</span>
              <span>
                <span className="block text-sm font-medium text-wt-text">{step.title}</span>
                <span className="mt-0.5 block text-xs text-wt-text-muted">{step.hint}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {failed ? null : (
        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-wt-text">{COPY.poolTitle}</h3>
              <p className="text-sm text-wt-text-muted">{COPY.poolDescription}</p>
            </div>
            <Link href={DASHBOARD_ROUTES["talent-pool"]} className="inline-flex items-center gap-1 text-sm font-medium text-[var(--wt-brand)] hover:underline">
              {COPY.poolAll}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {loading && !available.length ? (
            <AllocationRowsSkeleton rows={3} label={PERSON_COPY.loading} />
          ) : available.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {available.slice(0, COPY.poolShown).map((item) => (
                <li key={item.id} className="flex items-center gap-3 rounded-xl border border-wt-border p-3.5">
                  <PersonAvatar name={item.name} email={item.email} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-wt-text">{item.name}</p>
                    <p className="truncate text-xs text-wt-text-muted">{[item.percent === null ? "" : COPY.poolFree(item.percent), item.role].filter(Boolean).join(" · ")}</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" disabled={!item.email} aria-label={`${ALLOCATION_COPY.allocate} ${item.name}`} onClick={() => onAllocate(item.raw)}>{ALLOCATION_COPY.allocate}</Button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState variant="inline" title={COPY.poolEmpty} />
          )}
        </section>
      )}
    </div>
  );
}
