"use client";

import { useState } from "react";

import { ExtensionForm } from "@/components/dashboard/sections/extension/ExtensionForm";
import { ExtensionList } from "@/components/dashboard/sections/extension/ExtensionList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { Button } from "@/components/ui/button";
import { EXTENSION_COPY as COPY } from "@/constants/allocationExtension";
import { REPORT_COPY } from "@/constants/reports";
import { useAuth } from "@/context/AuthContext";
import { useExtensionRequests } from "@/hooks/dashboard/useExtensionRequests";

const REVIEWERS = ["ROLE_HR", "ROLE_ADMIN"];
// Delivery and Account Managers run the allocations of their projects just as Project Managers do, so they ask too.
const REQUESTERS = ["ROLE_MANAGER", "ROLE_AM", "ROLE_DM"];

/** Keeping people on a project for longer: managers ask, HR and Admin decide (and can ask too). */
export function AllocationExtensionPanel() {
  const { user } = useAuth();
  const roles: readonly string[] = user?.roles ?? [];
  const isReviewer = roles.some((role) => REVIEWERS.includes(role));
  const allowed = isReviewer || roles.some((role) => REQUESTERS.includes(role));
  // UI state: whether the request form is open.
  const [asking, setAsking] = useState(false);
  const requests = useExtensionRequests(isReviewer, allowed);

  return (
    <div className="space-y-4">
      <PageHero
        title={COPY.title}
        description={isReviewer ? COPY.reviewDescription : COPY.ownDescription}
        action={
          allowed ? (
            <>
              <RefreshIconButton onClick={() => void requests.query.refetch()} loading={requests.query.isFetching} label={REPORT_COPY.refresh} />
              <Button type="button" variant="brand" aria-expanded={asking} disabled={asking} onClick={() => setAsking(true)}>{COPY.start}</Button>
            </>
          ) : undefined
        }
      />
      {allowed ? (
        <>
          {asking ? <ExtensionForm onClose={() => setAsking(false)} /> : null}
          <ExtensionList requests={requests} isReviewer={isReviewer} />
        </>
      ) : (
        <EmptyState title={COPY.deniedTitle} description={COPY.denied} />
      )}
    </div>
  );
}
