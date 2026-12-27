import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder in the shape of the rows, so nothing jumps when they arrive. */
export function AllocationRowsSkeleton({ rows = 5, label }: { rows?: number; label: string }) {
  return (
    <div role="status" aria-label={label} className="divide-y divide-wt-border">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-40 max-w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="hidden h-3 w-1/3 sm:block" />
        </div>
      ))}
    </div>
  );
}
