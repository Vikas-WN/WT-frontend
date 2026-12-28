"use client";

import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";

import { SentListPage } from "@/components/audience/SentListPage";
import { FormBuilderDialog } from "@/components/dashboard/forms/FormBuilderDialog";
import { FormFillPanel } from "@/components/dashboard/forms/FormFillPanel";
import { FormResponsesPanel } from "@/components/dashboard/forms/FormResponsesPanel";
import { FormTable } from "@/components/dashboard/forms/FormTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { FORM_CATEGORY_OPTIONS } from "@/constants/contentCategories";
import { FORM_COPY as COPY, FORM_STATUS_OPTIONS } from "@/constants/forms";
import { useFormsPage } from "@/hooks/forms/useFormsPage";

const CATEGORIES = { label: COPY.categoryLabel, options: [{ value: "", label: COPY.allCategories }, ...FORM_CATEGORY_OPTIONS.map(({ value, label }) => ({ value, label }))] };

function FormsView({ linkedId }: { linkedId: number | null }) {
  const view = useFormsPage(linkedId);
  const { opened } = view;
  return (
    <>
      <SentListPage
        id="forms"
        title={COPY.pageTitle}
        description={COPY.pageDescription}
        action={view.canSend ? <Button variant="brand" onClick={() => view.open({ kind: "new" })}><Plus aria-hidden /> {COPY.create}</Button> : undefined}
        tabs={view.tabs}
        tab={view.tab}
        onTab={view.setTab}
        filters={view.filters}
        searchLabel={COPY.searchPlaceholder}
        categories={CATEGORIES}
        moreFilters={view.sent ? null : <ToolbarFilterSelect value={view.status} onChange={view.setStatus} options={[...FORM_STATUS_OPTIONS]} aria-label={COPY.statusLabel} className="sm:w-40" />}
        moreFiltersActive={view.status !== "all"}
        onClear={view.clear}
        query={view.query}
        count={COPY.count}
        empty={view.sent ? { title: COPY.emptySentTitle, description: COPY.emptySentDescription } : { title: COPY.emptyToFillTitle, description: COPY.emptyToFillDescription }}
        notice={view.linkGone ? <EmptyState variant="inline" title={COPY.linkGone} /> : null}
      >
        <FormTable items={view.items} mode={view.sent ? "sent" : "mine"} onOpen={(id) => view.open({ kind: view.sent ? "results" : "fill", id })} />
      </SentListPage>
      {opened?.kind === "fill" ? <FormFillPanel key={opened.id} formId={opened.id} onClose={view.close} /> : null}
      {opened?.kind === "results" ? <FormResponsesPanel key={opened.id} formId={opened.id} onClose={view.close} /> : null}
      {opened?.kind === "new" ? <FormBuilderDialog onClose={view.close} /> : null}
    </>
  );
}

export function FormsPageClient() {
  const linkedId = Number(useSearchParams().get("formId")) || null;
  // A new link starts a fresh view, so it opens its own form.
  return <FormsView key={linkedId ?? "all"} linkedId={linkedId} />;
}
