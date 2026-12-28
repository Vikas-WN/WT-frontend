"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { RECORD_COPY as COPY } from "@/constants/employeeRecord";
import { useEmployeeLeaveBalances } from "@/hooks/employee-directory/useEmployeeLeaveBalances";

export function EmployeeLeaveBalancesCard({ empId, enabled = true }: { empId: string; enabled?: boolean }) {
  const { data, isLoading, isError, refetch } = useEmployeeLeaveBalances(empId, { enabled });

  if (isError) {
    return <EmptyState title={COPY.leaveFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />;
  }
  if (!isLoading && !data) return <EmptyState title={COPY.leaveEmpty} />;

  return (
    <SummaryStrip
      label={COPY.leave}
      loading={isLoading}
      items={[
        { id: "total", label: "Leave available", value: data?.leave?.total ?? 0 },
        { id: "primary", label: "Primary leave", value: data?.leave?.primary ?? 0 },
        { id: "secondary", label: "Secondary leave", value: data?.leave?.secondary ?? 0, hint: "Includes carry forward" },
        { id: "compOff", label: "Comp-off", value: data?.comp_off_balance ?? 0 },
      ]}
    />
  );
}
