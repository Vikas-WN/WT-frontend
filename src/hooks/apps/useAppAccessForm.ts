"use client";

import { useState } from "react";
import { APP_ACCESS_COPY, APP_RATE_LIMIT_MAX, APP_RATE_LIMIT_MIN } from "@/constants/appKeyAccess";
import { useUpdateApp } from "@/hooks/apps/useApps";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import type { AppKeyResponse } from "@/types/apiKey";

type Draft = { ips: string; rateLimit: string; fullAccess: boolean };

function toDraft(app: AppKeyResponse): Draft {
  return { ips: app.allowed_ips.join("\n"), rateLimit: String(app.rate_limit_per_minute), fullAccess: app.full_api_access };
}

export function useAppAccessForm(app: AppKeyResponse) {
  const update = useUpdateApp(app.id);
  // Only what the admin changed and has not saved; null means "show the saved values".
  const [draft, setDraft] = useState<Draft | null>(null);
  const saved = toDraft(app);
  const values = draft ?? saved;

  const rate = Number(values.rateLimit);
  const rateValid = Number.isInteger(rate) && rate >= APP_RATE_LIMIT_MIN && rate <= APP_RATE_LIMIT_MAX;
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const save = async () => {
    try {
      await update.mutateAsync({
        allowed_ips: values.ips.split(/[\s,]+/).filter(Boolean),
        rate_limit_per_minute: rate,
        // Sent only when changed, so saving an address can never widen a key by accident.
        ...(values.fullAccess !== saved.fullAccess ? { full_api_access: values.fullAccess } : {}),
      });
      setDraft(null);
      showSuccessToast(APP_ACCESS_COPY.saved);
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : APP_ACCESS_COPY.saveFailed);
    }
  };

  return {
    values,
    change: (patch: Partial<Draft>) => setDraft({ ...values, ...patch }),
    reset: () => setDraft(null),
    save: () => void save(),
    saving: update.isPending,
    canReset: dirty && !update.isPending,
    canSave: dirty && rateValid && !update.isPending,
    // Offered only to keys that have it or have used it: it can be undone, but not handed out to new keys.
    showFullAccess: app.full_api_access || app.last_full_access_use_at != null,
  };
}
