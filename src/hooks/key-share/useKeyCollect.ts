"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError } from "@/api/error";
import { COLLECT_COPY, KEY_SHARE_QUERY_KEYS } from "@/constants/keyShare";
import { keyShareService } from "@/services/keyShare.service";

/** Another link pasted into this tab changes only the part after "#": start afresh, with nothing left of the first. */
const subscribe = () => {
  const restart = () => window.location.reload();
  window.addEventListener("hashchange", restart);
  return () => window.removeEventListener("hashchange", restart);
};

const isGone = (error: unknown) => error instanceof ApiError && (error.status === 410 || error.status === 422);

/** The page behind the link in the email: check the link, take the access code, show the key once. */
export function useKeyCollect() {
  // The token sits after the "#", which browsers do not send to servers. null while rendering on the server.
  const token = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  // The form as typed.
  const [code, setCode] = useState("");
  const [accepted, setAccepted] = useState(false);

  const preview = useQuery({
    queryKey: KEY_SHARE_QUERY_KEYS.collect(token ?? ""),
    queryFn: () => keyShareService.preview(token ?? ""),
    enabled: Boolean(token),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const collect = useMutation({
    mutationFn: () => keyShareService.collect(token ?? "", code),
    gcTime: 0, // the answer holds the key: forget it with the page
    // The link is used up: take it out of the address bar and the history entry.
    onSuccess: () => window.history.replaceState(null, "", window.location.pathname),
  });
  const collected = collect.data ?? null;

  // The browser asks before closing the tab, because the key cannot be shown again.
  useEffect(() => {
    if (!collected) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [collected]);

  return {
    collected,
    gone: token === "" || isGone(preview.error) || isGone(collect.error),
    share: preview.data ?? null,
    loadFailed: preview.isError,
    retry: () => void preview.refetch(),
    code,
    setCode,
    accepted,
    setAccepted,
    canOpen: code.trim().length > 0 && accepted && !collect.isPending,
    opening: collect.isPending,
    // Worded for people by the backend ("That access code is not right. 3 tries left.").
    error: collect.error ? (collect.error instanceof ApiError && collect.error.status === 400 ? collect.error.message : COLLECT_COPY.collectFailed) : null,
    open: () => collect.mutate(),
  };
}

export type KeyCollect = ReturnType<typeof useKeyCollect>;
