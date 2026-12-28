"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { COLLEAGUE_COPY as COPY } from "@/constants/myAllocations";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useColleagueProfile } from "@/hooks/allocation/useColleagueProfile";
import { formatRoleDisplayValue } from "@/utils/roles";

/** Who a colleague on my project is and how to reach them. Nothing about their time or dates. */
export function ColleagueProfilePageClient({ empId }: { empId: string }) {
  const { data, isLoading, refetch } = useColleagueProfile(empId);
  return (
    <DashboardPageShell>
      <div className="max-w-3xl space-y-4">
        <Link href={DASHBOARD_ROUTES["my-allocations"]} className="inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-wt-brand hover:underline">
          <ArrowLeft className="size-4" aria-hidden />
          {COPY.back}
        </Link>
        <PageHero title={data?.employeeName ?? COPY.title} />
        {data ? (
          <section aria-label={data.employeeName} className="wt-list-workspace p-4">
            <DetailList
              items={[
                { label: COPY.role, value: data.role ? formatRoleDisplayValue(data.role) : null },
                { label: COPY.department, value: data.department },
                { label: COPY.email, value: <a href={`mailto:${data.employeeEmail}`} className="text-wt-brand hover:underline">{data.employeeEmail}</a> },
                { label: COPY.phone, value: data.phoneNumber },
                { label: COPY.empId, value: data.empId },
              ]}
            />
          </section>
        ) : isLoading ? (
          <div role="status" aria-label={COPY.loading} className="wt-list-workspace grid gap-4 p-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-9 w-full" />)}
          </div>
        ) : (
          <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
        )}
      </div>
    </DashboardPageShell>
  );
}
