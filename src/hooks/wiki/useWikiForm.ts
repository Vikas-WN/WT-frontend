"use client";

import { useState } from "react";

import { POLICY_FORM_COPY as COPY } from "@/constants/policies";
import { notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { WikiPageDetail, WikiSpace } from "@/types/wiki";
import { apiRecord } from "@/utils/apiCollection";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Writing a new document, or changing one. */
export function useWikiForm(space: WikiSpace, page: WikiPageDetail | null, startCategory: string, onSaved: (id: number) => void) {
  // What is typed, until it is saved.
  const [draft, setDraft] = useState({ title: page?.title ?? "", category: page ? (page.category ?? "") : startCategory, content: page?.content ?? "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const titleMissing = !draft.title.trim();

  const save = async () => {
    if (titleMissing) return setError(COPY.titleRequired);
    setError(null);
    setSaving(true);
    const payload = { title: draft.title.trim(), category: draft.category.trim() || null, content: draft.content };
    try {
      const response = page ? await hrmsService.updateWikiPage(page.id, payload) : await hrmsService.createWikiPage({ space, ...payload });
      notifySuccess(page ? COPY.updated : COPY.created);
      const saved = apiRecord<WikiPageDetail>(response);
      if (saved) onSaved(saved.id);
    } catch (failure) {
      setError(toUserFriendlyApiErrorMessage(failure, COPY.failed));
    } finally {
      setSaving(false);
    }
  };

  return { draft, set: (field: keyof typeof draft) => (value: string) => setDraft((current) => ({ ...current, [field]: value })), error, saving, save };
}
