"use client";

import { useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

import { AttendanceBucketDialog } from "@/components/dashboard/home/attendance/AttendanceBucketDialog";
import { BUCKET_META, BUCKET_ORDER, type BucketKey } from "@/components/dashboard/home/attendance/attendanceMeta";
import { CardBody, CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { HOME_ATTENDANCE_COPY as COPY } from "@/constants/homeCards";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { AttendanceBucket, AttendanceSnapshot } from "@/services/hrms.service";

const NAMES_SHOWN = 3;

function firstNames(bucket: AttendanceBucket): string {
  const names = bucket.employees.slice(0, NAMES_SHOWN).map((person) => person.name.split(" ")[0]);
  const more = bucket.count - names.length;
  return names.length ? names.join(", ") + (more > 0 ? COPY.andOthers(more) : "") : COPY.none;
}

/** One place: the figure opens the list of people. */
function Bucket({ bucketKey, bucket, onOpen }: { bucketKey: BucketKey; bucket: AttendanceBucket; onOpen: () => void }) {
  const { label, bar } = BUCKET_META[bucketKey];
  return (
    <div className="min-w-0 py-2.5 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
      <p className="flex items-center gap-2 text-xs text-wt-text-muted">
        <span className={cn("size-2 shrink-0 rounded-full", bar)} aria-hidden />
        {label}
      </p>
      {bucket.count > 0 ? (
        <button type="button" onClick={onOpen} aria-label={COPY.open(label, bucket.count)} className="mt-0.5 cursor-pointer rounded-sm text-xl font-semibold tabular-nums text-wt-text underline decoration-wt-border-md decoration-1 underline-offset-4 hover:text-wt-brand">
          {bucket.count}
        </button>
      ) : (
        <p className="mt-0.5 text-xl font-semibold tabular-nums text-wt-text">0</p>
      )}
      <p className="mt-0.5 text-sm text-wt-text-muted">{firstNames(bucket)}</p>
    </div>
  );
}

function Snapshot({ data }: { data: AttendanceSnapshot }) {
  // UI state: the group whose people are listed in the panel.
  const [open, setOpen] = useState<BucketKey | null>(null);
  const total = BUCKET_ORDER.reduce((sum, key) => sum + data[key].count, 0);
  return (
    <>
      <div className="mt-1 flex h-2 gap-0.5 overflow-hidden rounded-sm bg-wt-surface-3" aria-hidden>
        {total > 0 ? BUCKET_ORDER.filter((key) => data[key].count > 0).map((key) => <span key={key} className={BUCKET_META[key].bar} style={{ width: `${(data[key].count / total) * 100}%` }} />) : null}
      </div>
      <div className="mt-3 grid grid-cols-1 divide-y divide-wt-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {BUCKET_ORDER.map((key) => <Bucket key={key} bucketKey={key} bucket={data[key]} onOpen={() => setOpen(key)} />)}
      </div>
      {open ? <AttendanceBucketDialog bucketKey={open} bucket={data[open]} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

/** HR and Admin: the headcount split by where people are today. */
export function AttendanceCard({ query }: { query: UseQueryResult<AttendanceSnapshot | null> }) {
  const total = query.data ? BUCKET_ORDER.reduce((sum, key) => sum + (query.data?.[key].count ?? 0), 0) : undefined;
  return (
    <HomeCard title={COPY.title} note={total === undefined ? undefined : COPY.people(total)} href={DASHBOARD_ROUTES["whos-out"]} cta={COPY.cta}>
      <CardBody query={query}>{(data) => (data ? <Snapshot data={data} /> : <CardEmpty text={COPY.none} />)}</CardBody>
    </HomeCard>
  );
}
