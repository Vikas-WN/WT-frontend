import { InlineText } from "@/components/developers/InlineText";
import { ERRORS_COPY, PORTAL_ERRORS } from "@/constants/developerPortal/guides";
import { errorAnchor } from "@/utils/developerPortal/search";

export function ErrorList() {
  return (
    <ul className="divide-y divide-wt-border rounded-xl border border-wt-border bg-wt-surface-1">
      {PORTAL_ERRORS.map((error) => (
        <li key={error.status} id={errorAnchor(error.status)} className="grid scroll-mt-32 gap-2 px-4 py-4 text-sm md:grid-cols-[11rem_minmax(0,1fr)] md:gap-6">
          <h3 className="font-semibold text-wt-text">
            <span className="block font-mono">{error.status}</span>
            {error.name}
          </h3>
          <div className="min-w-0 space-y-1.5 leading-relaxed text-wt-text-muted">
            <p><InlineText text={error.meaning} /></p>
            <p><strong className="font-semibold text-wt-text">{ERRORS_COPY.errors.action}: </strong><InlineText text={error.action} /></p>
            <p><strong className="font-semibold text-wt-text">{ERRORS_COPY.errors.retry} </strong>{error.retry}.</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
