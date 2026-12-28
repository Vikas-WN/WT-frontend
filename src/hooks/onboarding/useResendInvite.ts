"use client";

import { useState } from "react";

import { INVITED_COPY as COPY } from "@/constants/onboarding";
import { useHrAction } from "@/hooks/onboarding/useHrAction";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Sends the invite again, to one person or to several one after the other. */
export function useResendInvite() {
  const runHrAction = useHrAction();
  // Who is being sent to right now, and whether that is part of a batch.
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [batch, setBatch] = useState(false);
  const send = (email: string) => runHrAction(() => hrmsService.resendOnboardInvite({ email }));

  const resend = async (address: string) => {
    const email = address.trim().toLowerCase();
    if (!email) return;
    setSendingTo(email);
    try {
      await send(email);
      showSuccessToast(COPY.resent, `resend-invite-${email}`);
    } catch (error) {
      showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.resendFailed));
    } finally {
      setSendingTo(null);
    }
  };

  const resendMany = async (addresses: string[]) => {
    const emails = [...new Set(addresses.map((email) => email.trim().toLowerCase()).filter(Boolean))];
    if (!emails.length || batch) return;
    setBatch(true);
    let sent = 0;
    try {
      for (const email of emails) {
        setSendingTo(email);
        try {
          await send(email);
          sent += 1;
        } catch {
          // Counted below; the others still get theirs.
        }
      }
    } finally {
      setSendingTo(null);
      setBatch(false);
    }
    const failed = emails.length - sent;
    if (!failed) showSuccessToast(sent === 1 ? COPY.resent : `Invitations have been resent successfully to ${sent} employees.`);
    else if (!sent) showErrorToast(`Failed to resend invites to ${failed} employee${failed === 1 ? "" : "s"}.`);
    else showErrorToast(`${sent} invite${sent === 1 ? "" : "s"} sent, ${failed} failed.`);
  };

  return { sendingTo, batch, busy: batch || Boolean(sendingTo), resend, resendMany };
}
