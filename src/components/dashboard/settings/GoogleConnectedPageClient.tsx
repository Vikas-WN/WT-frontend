"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { WtLoader } from "@/components/dashboard/ui/WtLoader";
import { Button } from "@/components/ui/button";
import { GOOGLE_ACCOUNT_COPY as COPY, GOOGLE_ACCOUNT_SETTINGS_HREF } from "@/constants/googleAccount";
import { useFinishGoogle } from "@/hooks/integrations/useGoogleAccount";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Where Google sends people back after they allowed, or refused, the search of their files and chats. */
export function GoogleConnectedPageClient() {
  const back = useSearchParams();
  const code = back.get("code") ?? "";
  const state = back.get("state") ?? "";
  const finish = useFinishGoogle(code, state);
  if (code && state && finish.isPending) return <DashboardPageShell><WtLoader label={COPY.finishing} /></DashboardPageShell>;
  const problem = finish.error ? toUserFriendlyApiErrorMessage(finish.error, COPY.failed) : COPY.cancelled;

  return (
    <DashboardPageShell>
      <section role="status" className="mx-auto mt-16 w-full max-w-md px-4">
        <h1 className="text-2xl font-semibold text-wt-text">{finish.isSuccess ? COPY.done : COPY.finishFailed}</h1>
        <p className="mt-1.5 text-sm text-wt-text-muted">{finish.isSuccess ? COPY.doneText : problem}</p>
        <Button className="mt-5" variant="outline" nativeButton={false} render={<Link href={GOOGLE_ACCOUNT_SETTINGS_HREF} />}>{COPY.back}</Button>
      </section>
    </DashboardPageShell>
  );
}
