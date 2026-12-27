import { InlineText } from "@/components/developers/InlineText";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import type { EndpointParam } from "@/types/developerPortal";

interface ParamListProps {
  params: readonly EndpointParam[];
  /** Off for a list where "required" means nothing, such as the date formats. */
  showRequired?: boolean;
}

/** A list rather than a table, so that nothing has to scroll sideways on a phone. */
export function ParamList({ params, showRequired = true }: ParamListProps) {
  return (
    <dl className="divide-y divide-wt-border rounded-xl border border-wt-border bg-wt-surface-1">
      {params.map((param) => (
        <div key={param.name} className="grid gap-1 px-4 py-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-6">
          <dt className="min-w-0">
            <span className="block font-mono text-[13px] font-semibold text-wt-text [overflow-wrap:anywhere]">{param.name}</span>
            <span className="mt-0.5 block text-xs text-wt-text-faint">
              {param.type}
              {showRequired ? ` · ${param.required ? PORTAL_COPY.required : PORTAL_COPY.optional}` : null}
            </span>
          </dt>
          <dd className="min-w-0 text-sm leading-relaxed text-wt-text-muted"><InlineText text={param.notes} /></dd>
        </div>
      ))}
    </dl>
  );
}
