import { ChevronRight } from "lucide-react";

import { SHELL_COPY } from "@/constants/shell";

/** Where you are: the navigation group, then the page. */
export function HeaderBreadcrumb({ section, page }: { section: string | null; page: string }) {
  return (
    <nav aria-label={SHELL_COPY.breadcrumb} className="min-w-0 text-base">
      <ol className="flex min-w-0 items-center gap-1.5 text-wt-text-muted">
        {section ? (
          <>
            <li className="hidden shrink-0 @[11rem]:block">{section}</li>
            <li aria-hidden className="hidden shrink-0 text-wt-text-faint @[11rem]:block"><ChevronRight className="size-3.5" /></li>
          </>
        ) : null}
        <li className="min-w-0 truncate font-semibold text-wt-text" aria-current="page" title={page}>{page}</li>
      </ol>
    </nav>
  );
}
