"use client";

import { useState } from "react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { POLICY_COPY as COPY } from "@/constants/policies";
import { useAuth } from "@/context/AuthContext";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { WikiPageDetail, WikiPageSummary, WikiSpace } from "@/types/wiki";
import { apiCollection, apiRecord } from "@/utils/apiCollection";
import { normalizeRoles } from "@/utils/roles";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** What is on the page: the list, one document, or the editor (null = a new document). */
type View = { kind: "list" } | { kind: "read"; id: number } | { kind: "edit"; page: WikiPageDetail | null };

/** The documents of one space, the open one, and what this person may do with them. */
export function useWikiSpace(space: WikiSpace) {
  const { user } = useAuth();
  const roles = normalizeRoles(user?.roles ?? []);
  const canWrite = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");

  const [view, setView] = useState<View>({ kind: "list" });
  // The filters, and a counter that asks for the list or the open document again.
  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState("");
  const [tick, setTick] = useState(0);
  // The document a delete question is about, and whether it is being deleted.
  const [removing, setRemoving] = useState<WikiPageDetail | null>(null);
  const [busy, setBusy] = useState(false);
  const search = useSearchTerm(searchInput);

  const list = useLoad((signal) => hrmsService.listWikiPages({ space, size: 100, category: category || undefined, search: search || undefined }, signal), [space, category, search, tick]);
  const categories = useLoad(() => hrmsService.listWikiCategories(space), [space, tick]);
  const readId = view.kind === "read" ? view.id : null;
  const page = useLoad(async () => (readId === null ? null : apiRecord<WikiPageDetail>(await hrmsService.getWikiPage(readId))), [readId, tick]);

  const refresh = () => setTick((current) => current + 1);
  const toList = () => setView({ kind: "list" });

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await hrmsService.deleteWikiPage(removing.id);
      notifySuccess(COPY.removed);
      setRemoving(null);
      toList();
      refresh();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, COPY.removeFailed));
    } finally {
      setBusy(false);
    }
  };

  return {
    canWrite,
    view,
    toList,
    read: (id: number) => setView({ kind: "read", id }),
    edit: (target: WikiPageDetail | null) => setView({ kind: "edit", page: target }),
    saved: (id: number) => {
      setView({ kind: "read", id });
      refresh();
    },
    refresh,
    list: {
      status: list.status,
      loaded: list.data !== null,
      items: apiCollection<WikiPageSummary>(list.data).filter((item) => item && typeof item.title === "string"),
    },
    categories: apiCollection<unknown>(categories.data).filter((value): value is string => typeof value === "string"),
    searchInput,
    setSearchInput,
    category,
    setCategory,
    filtered: Boolean(search || category),
    clear: () => {
      setSearchInput("");
      setCategory("");
    },
    /** Never the document that was open before. */
    page: { status: page.status, data: page.data?.id === readId ? page.data : null },
    removing,
    askRemove: setRemoving,
    remove,
    busy,
  };
}

export type WikiSpaceView = ReturnType<typeof useWikiSpace>;
