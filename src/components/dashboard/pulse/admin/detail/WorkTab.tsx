import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";

import { recognitionLabel } from "@/constants/pulseRecognitions";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { safeHttpUrl } from "@/utils/ratingsComparison";

function Part({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <section aria-label={title} className="min-w-0 text-sm">
      <h3 className="font-semibold text-wt-text">{title}</h3>
      {children.length ? <ul className="mt-1.5 divide-y divide-wt-border border-t border-wt-border">{children}</ul> : <p className="mt-1.5 border-t border-wt-border py-2 text-wt-text-muted">{empty}</p>}
    </section>
  );
}

/** What the employee says they worked on this month: projects, recognitions, and certifications with their proof. */
export function WorkTab({ submission }: { submission: MonthlySubmissionItem }) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
      <Part title="Projects" empty="No projects picked.">
        {submission.project_codes.map((code) => <li key={code} className="py-2 text-wt-text">{code}</li>)}
      </Part>
      <Part title="Recognitions" empty={submission.recognitions_count ? `${submission.recognitions_count} claimed (type not recorded)` : "None claimed."}>
        {(submission.recognitions ?? []).map((r) => (
          <li key={r.type} className="py-2 text-wt-text">
            {recognitionLabel(r.type)}
            {r.note ? <span className="block text-wt-text-muted">{r.note}</span> : null}
          </li>
        ))}
      </Part>
      <Part title="Certifications" empty="None claimed.">
        {submission.certifications.map((c) => {
          const name = submission.certification_details.find((d) => d.id === c.certification_id)?.name ?? `Certification #${c.certification_id}`;
          const href = c.proof ? safeHttpUrl(c.proof) : null;
          return (
            <li key={c.certification_id} className="py-2 [overflow-wrap:anywhere]">
              <span className="block text-wt-text">{name}</span>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-wt-brand hover:underline">{href} <ExternalLink className="size-3 shrink-0" aria-hidden /></a>
              ) : (
                <span className={c.proof?.trim() ? "text-wt-text-muted" : "text-wt-warning"}>{c.proof?.trim() || "No proof given"}</span>
              )}
            </li>
          );
        })}
      </Part>
    </div>
  );
}
