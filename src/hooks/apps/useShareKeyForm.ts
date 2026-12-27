"use client";

import { useState } from "react";
import { SHARE_COPY } from "@/constants/keyShare";
import { useAuth } from "@/context/AuthContext";
import { useShareEmailPreview, useShareKey } from "@/hooks/apps/useKeyShares";
import { showErrorToast } from "@/lib/toast";
import type { AppKeyResponse } from "@/types/apiKey";
import type { KeyShareLinkHours, ShareKeyDraft } from "@/types/keyShare";

interface FormValues {
  name: string;
  email: string;
  message: string;
  linkHours: KeyShareLinkHours;
  acknowledged: boolean;
}

const EMPTY: FormValues = { name: "", email: "", message: "", linkHours: 24, acknowledged: false };
const EMAIL = /^[^@\s;,<>]+@[^@\s;,<>]+\.[^@\s;,<>]+$/;

const domainOf = (email: string) => email.trim().toLowerCase().split("@")[1] ?? "";
const errorText = (error: unknown) => (error instanceof Error && error.message ? error.message : SHARE_COPY.failed);

export function useShareKeyForm(app: AppKeyResponse) {
  const { user } = useAuth();
  const share = useShareKey(app.id);
  const preview = useShareEmailPreview(app.id);
  // The form as typed; nothing here comes from the server.
  const [values, setValues] = useState<FormValues>(EMPTY);

  const emailValid = EMAIL.test(values.email.trim());
  const complete = values.name.trim().length > 0 && emailValid && !app.full_api_access;
  const draft: ShareKeyDraft = {
    recipient_name: values.name.trim(),
    recipient_email: values.email.trim(),
    message: values.message.trim() || null,
    link_hours: values.linkHours,
  };

  return {
    values,
    // Changing who it goes to takes back the "I have checked" tick.
    change: (patch: Partial<FormValues>) =>
      setValues((now) => ({ ...now, ...("email" in patch ? { acknowledged: false } : {}), ...patch })),
    isOutside: emailValid && domainOf(values.email) !== domainOf(user?.email ?? ""),
    canPreview: complete && !preview.isPending && !share.isPending,
    canSend: complete && values.acknowledged,
    sending: share.isPending,
    sent: share.data ?? null,
    preview: preview.data ?? null,
    previewing: preview.isPending,
    showPreview: () => preview.mutate(draft, { onError: (error) => showErrorToast(errorText(error)) }),
    hidePreview: () => preview.reset(),
    send: () => share.mutate({ ...draft, acknowledged: true }, { onError: (error) => showErrorToast(errorText(error)) }),
  };
}

export type ShareKeyForm = ReturnType<typeof useShareKeyForm>;
