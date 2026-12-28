import { RESUMES_COPY as COPY } from "@/constants/resumes";
import { documentHref } from "@/utils/documentLinks";

/** Opens a resume in a new tab. `name` tells links in a list apart for screen readers. */
export function EmployeeResumeLink({ href, name }: { href?: string | null; name?: string }) {
  // `s3://…` resumes open through the API; a typed web link opens as is; anything else has nothing to open.
  const url = documentHref(href);
  if (!url) return <span className="text-wt-text-muted">—</span>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name ? COPY.openFor(name) : undefined} className="font-medium text-wt-brand hover:underline">
      {COPY.open}
    </a>
  );
}
