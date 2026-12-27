import { InlineText } from "@/components/developers/InlineText";
import type { EndpointStatus } from "@/types/developerPortal";

export function StatusCodeList({ statuses }: { statuses: readonly EndpointStatus[] }) {
  return (
    <dl className="divide-y divide-wt-border rounded-xl border border-wt-border bg-wt-surface-1">
      {statuses.map(({ status, meaning }) => (
        <div key={status} className="flex gap-4 px-4 py-3 text-sm">
          <dt className="w-10 shrink-0 font-mono font-semibold text-wt-text">{status}</dt>
          <dd className="min-w-0 leading-relaxed text-wt-text-muted"><InlineText text={meaning} /></dd>
        </div>
      ))}
    </dl>
  );
}
