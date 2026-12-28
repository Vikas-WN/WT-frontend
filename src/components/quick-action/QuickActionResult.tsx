"use client";

import Link from "next/link";
import { Check, Clock, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { QUICK_ACTION_COPY as COPY } from "@/constants/quickAction";
import { cn } from "@/lib/utils";

export type ResultKind = "approved" | "rejected" | "decided" | "expired";

const KIND = {
  approved: { icon: Check, tone: "text-wt-success", title: COPY.approved, detail: COPY.approvedDetail },
  rejected: { icon: X, tone: "text-wt-danger", title: COPY.rejected, detail: COPY.rejectedDetail },
  decided: { icon: Check, tone: "text-wt-text-muted", title: COPY.alreadyDecided, detail: COPY.alreadyDecidedDetail },
  expired: { icon: Clock, tone: "text-wt-warning", title: COPY.expiredTitle, detail: COPY.expiredDetail },
} as const;

/** The end state of the page: what happened, and a way into WebTrak. */
export function QuickActionResult({ kind }: { kind: ResultKind }) {
  const { icon: Icon, tone, title, detail } = KIND[kind];
  return (
    <div className="wt-soft-in px-6 py-8 text-center" role="status">
      <Icon className={cn("mx-auto size-7", tone)} aria-hidden />
      <h1 className="mt-3 text-lg font-semibold text-wt-text">{title}</h1>
      <p className="mt-1 text-sm text-wt-text-muted">{detail}</p>
      <Button className="mt-5" variant="outline" nativeButton={false} render={<Link href="/dashboard/home" />}>{COPY.openWebTrak}</Button>
    </div>
  );
}
