"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ApprovalRow } from "@/components/dashboard/home/ApprovalRow";
import { CardEmpty, CardError, CardList, CardSkeleton, HomeCard } from "@/components/dashboard/home/HomeCard";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { HOME_APPROVALS_COPY as COPY, HOME_APPROVALS_MAX_ROWS, HOME_APPROVALS_QUERY_KEY, HOME_APPROVALS_TABS, type HomeApprovalsTab } from "@/constants/homeCards";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { approvalTab, type PendingApprovalItem } from "@/utils/homePendingApprovals";

const TAB_OPTIONS = HOME_APPROVALS_TABS.map(({ id, label }) => ({ value: id, label }));

/** Approvers: what is waiting for a decision, soonest first. Filter by kind, and approve right here. */
export function ApprovalsCard({ status, items, canDecideException }: { status: "loading" | "done" | "error"; items: readonly PendingApprovalItem[]; canDecideException: boolean }) {
  const queryClient = useQueryClient();
  // UI state: which kind of request is shown.
  const [tab, setTab] = useState<HomeApprovalsTab>("all");
  const filtered = useMemo(() => (tab === "all" ? items : items.filter((item) => approvalTab(item.type) === tab)), [items, tab]);
  const shown = filtered.slice(0, HOME_APPROVALS_MAX_ROWS);
  const rest = items.length - shown.length;
  const refresh = () => void queryClient.invalidateQueries({ queryKey: HOME_APPROVALS_QUERY_KEY });

  return (
    <HomeCard
      title={COPY.title}
      note={items.length || undefined}
      headerRight={items.length ? <SegmentedTabs value={tab} onChange={(value) => setTab(value as HomeApprovalsTab)} options={TAB_OPTIONS} label={COPY.kind} /> : undefined}
    >
      {status === "loading" ? (
        <CardSkeleton rows={HOME_APPROVALS_MAX_ROWS} />
      ) : status === "error" ? (
        <CardError onRetry={refresh} />
      ) : items.length === 0 ? (
        <CardEmpty text={COPY.allCaughtUpHint} />
      ) : (
        <>
          {shown.length === 0 ? (
            <CardEmpty text={COPY.nothingOfKind} />
          ) : (
            <CardList>
              {shown.map((item) => <ApprovalRow key={item.id} item={item} canDecideException={canDecideException} onApproved={refresh} />)}
            </CardList>
          )}
          <p className="mt-auto flex items-center justify-between gap-3 border-t border-wt-border pt-2.5 text-sm text-wt-text-muted">
            {rest > 0 ? COPY.moreInQueue(rest) : ""}
            <Link href={DASHBOARD_ROUTES["leave-team"]} className="font-medium text-wt-brand hover:underline">{COPY.reviewAll}</Link>
          </p>
        </>
      )}
    </HomeCard>
  );
}
