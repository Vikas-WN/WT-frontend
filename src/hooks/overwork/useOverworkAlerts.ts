"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { OVERWORK_COPY as COPY, OVERWORK_QUERY_KEY } from "@/constants/overwork";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { overworkService } from "@/services/overwork.service";
import type { OverworkAction, OverworkAnswer } from "@/types/overwork";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export function useOverworkAlerts(enabled = true) {
  return useQuery({ queryKey: OVERWORK_QUERY_KEY, enabled, queryFn: async () => (await overworkService.list()).data });
}

export function useOverworkAnswer(alertId: number, onDone: () => void) {
  const client = useQueryClient();
  // The answer as typed; it is saved once, on Save.
  const [action, setAction] = useState<OverworkAction>("TALKED");
  const [note, setNote] = useState("");
  const save = useMutation({
    mutationFn: (answer: OverworkAnswer) => overworkService.acknowledge(alertId, answer),
    onSettled: () => client.invalidateQueries({ queryKey: OVERWORK_QUERY_KEY }),
  });

  return {
    action,
    note,
    setAction,
    setNote,
    saving: save.isPending,
    save: () =>
      save.mutate(
        { action, note: note.trim() || null },
        {
          onSuccess: () => {
            showSuccessToast(COPY.saved);
            onDone();
          },
          onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.failed)),
        }
      ),
  };
}
