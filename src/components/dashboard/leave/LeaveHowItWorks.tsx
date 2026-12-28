import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { LEAVE_HOW_COPY as COPY } from "@/constants/leaveYearSummary";
import { DASHBOARD_ROUTES } from "@/constants/routes";

/** How leave is credited, for whoever wants to know. Closed until asked for. */
export function LeaveHowItWorks() {
  return (
    <details className="group text-sm">
      <summary className="flex min-h-7 cursor-pointer list-none items-center gap-1.5 font-medium text-wt-text [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 text-wt-text-muted transition-transform group-open:rotate-90 motion-reduce:transition-none" aria-hidden />
        {COPY.title}
      </summary>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-wt-text-muted">{COPY.points.map((point) => <li key={point}>{point}</li>)}</ul>
      <Link href={DASHBOARD_ROUTES.policies} className={`${LINK_CLASS} mt-2 inline-flex min-h-6 items-center`}>{COPY.policyLink}</Link>
    </details>
  );
}
