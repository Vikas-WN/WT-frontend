"use client";

import { useState } from "react";

import { InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { WikiContentView } from "@/components/dashboard/wiki/WikiContentView";
import { Button } from "@/components/ui/button";
import { POLICY_FORM_COPY as COPY } from "@/constants/policies";
import { useWikiForm } from "@/hooks/wiki/useWikiForm";
import type { WikiPageDetail, WikiSpace } from "@/types/wiki";

const MODES = [{ value: "write", label: COPY.write }, { value: "preview", label: COPY.preview }];

interface PolicyEditorProps {
  space: WikiSpace;
  /** Null writes a new document. */
  page: WikiPageDetail | null;
  startCategory: string;
  onSaved: (id: number) => void;
  onCancel: () => void;
}

/** Write a document, and see it as readers will before it is saved. */
export function PolicyEditor({ space, page, startCategory, onSaved, onCancel }: PolicyEditorProps) {
  const { draft, set, error, saving, save } = useWikiForm(space, page, startCategory, onSaved);
  // Whether the text or its preview is showing.
  const [mode, setMode] = useState("write");
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <PageHero raw title={page ? COPY.editTitle : COPY.newTitle} description={COPY.contentHint} />
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label={COPY.title} value={draft.title} onChange={set("title")} required />
        <InputField label={COPY.category} value={draft.category} onChange={set("category")} placeholder={COPY.categoryExample} />
      </div>
      <SegmentedTabs label={COPY.content} value={mode} onChange={setMode} options={MODES} />
      {mode === "write" ? (
        <TextAreaField label={COPY.content} value={draft.content} onChange={set("content")} textareaClassName="min-h-[45dvh]" placeholder={COPY.contentExample} />
      ) : (
        <div className="min-h-64 rounded-md border border-wt-border p-4"><WikiContentView content={draft.content} /></div>
      )}
      {error ? <p role="alert" className="text-sm text-wt-danger">{error}</p> : null}
      <div className="flex gap-2 border-t border-wt-border pt-4">
        <Button variant="brand" disabled={saving} onClick={() => void save()}>{saving ? COPY.saving : page ? COPY.save : COPY.create}</Button>
        <Button variant="outline" disabled={saving} onClick={onCancel}>{COPY.cancel}</Button>
      </div>
    </div>
  );
}
