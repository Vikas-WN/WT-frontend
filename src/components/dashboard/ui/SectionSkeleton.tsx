import { Skeleton } from "@/components/ui/skeleton";
import { ProfileBanner } from "@/components/employee-directory/ProfileBanner";

export function FormFieldsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-hidden>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  );
}

export function FormGridSkeleton({ fields = 12 }: { fields?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-hidden>
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-[var(--wt-control)] w-full" />
        </div>
      ))}
    </div>
  );
}

export function MetricCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3" aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="space-y-3 rounded-xl border border-wt-border bg-wt-surface-2/60 p-4"
        >
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="wt-flush divide-y divide-wt-border" aria-hidden>
      <div className="flex h-[var(--wt-row-head)] items-center gap-6 bg-wt-surface-2 px-4">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-16" style={{ marginRight: "auto" }} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex h-[var(--wt-row)] items-center gap-6 px-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-3.5 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1" aria-hidden>
      <ProfileBanner />
      <div className="flex items-start gap-3 px-4 sm:gap-5 sm:px-6">
        <Skeleton className="relative -mt-4 size-[4.5rem] shrink-0 rounded-full sm:-mt-10 sm:size-[6.25rem]" />
        <div className="min-w-0 flex-1 space-y-2 pt-4">
          <Skeleton className="h-6 w-48 max-w-full" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="mt-4 hidden h-9 w-28 sm:block" />
      </div>
      <div className="mx-4 mt-4 grid gap-3 border-t border-wt-border py-4 sm:mx-6 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-10 w-32 max-w-full" />)}
      </div>
    </div>
  );
}

export function ProfileDetailsSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-7" aria-hidden>
      <div>
        <Skeleton className="mb-3 h-4 w-56" />
        <div className="space-y-3 rounded-xl border border-wt-border bg-wt-surface-2/50 p-6">
          {Array.from({ length: rows }).map((_, index) => (
            <div key={index} className="flex flex-col gap-1 sm:flex-row sm:gap-4">
              <Skeleton className="h-4 w-32 shrink-0" />
              <Skeleton className="h-4 w-full max-w-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
