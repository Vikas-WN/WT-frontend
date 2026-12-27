"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { WtLoader } from "@/components/dashboard/ui/WtLoader";
import { GOOGLE_ACCOUNT_COPY as COPY, GOOGLE_ACCOUNT_SETTINGS_HREF } from "@/constants/googleAccount";
import { useFinishGoogle } from "@/hooks/integrations/useGoogleAccount";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Where Google sends people back after they allowed, or refused, the search of their files and chats. */
export function GoogleConnectedPageClient() {
  const back = useSearchParams();
  const code = back.get("code") ?? "";
  const state = back.get("state") ?? "";
  const finish = useFinishGoogle(code, state);
  if (code && state && finish.isPending) return <WtLoader label={COPY.finishing} />;
  const problem = finish.error ? toUserFriendlyApiErrorMessage(finish.error, COPY.failed) : COPY.cancelled;

  return (
    <section role="status" className="mx-auto mt-16 max-w-md rounded-3xl border border-wt-border bg-wt-surface-1 p-8 text-center">
      <h1 className="text-xl font-semibold text-wt-text">{finish.isSuccess ? COPY.done : COPY.finishFailed}</h1>
      <p className="mt-2 text-sm text-wt-text-muted">{finish.isSuccess ? COPY.doneText : problem}</p>
      <Link href={GOOGLE_ACCOUNT_SETTINGS_HREF} className="mt-6 inline-block text-sm font-medium text-wt-brand hover:underline">{COPY.back}</Link>
    </section>
  );
}
