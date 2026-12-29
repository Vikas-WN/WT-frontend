"use client";

import Link from "next/link";
import { ArrowUpRight, CodeXml, FileDown, Loader2 } from "lucide-react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { GuideArticle } from "@/components/guide/GuideArticle";
import { GuideContents } from "@/components/guide/GuideContents";
import { PulseHighlight } from "@/components/guide/PulseHighlight";
import { Button } from "@/components/ui/button";
import { PORTAL_LINK_COPY } from "@/constants/developerPortal/copy";
import { GUIDE_COPY as COPY, HANDBOOK_FILTER_LABELS } from "@/constants/guide";
import { dashboardHref } from "@/constants/routes";
import type { GuideHandbookKind } from "@/content/guide/guideContent";
import { useGuide } from "@/hooks/guide/useGuide";

export function GuidePageClient() {
  const {
    isClient, meta, query, setQuery, exporting, handleDownloadPdf, hasChapters, handbookView, handbookFilters, setHandbookOverride,
    groupedChapters, orderedChapters, firstPulseId, activeChapter, setActiveChapterId, contentRef,
  } = useGuide();

  return (
    <DashboardPageShell>
      <PageHero
        title={meta.pageTitle}
        description={meta.subtitle}
        action={
          <>
            {isClient ? null : <>
            <Button variant="ghost" nativeButton={false} render={<Link href="/documentation/" aria-label={COPY.documentationAria} />}><ArrowUpRight aria-hidden />{COPY.documentation}</Button>
            <Button variant="ghost" nativeButton={false} render={<Link href={dashboardHref("developers")} aria-label={PORTAL_LINK_COPY.aria} />}><CodeXml aria-hidden />{PORTAL_LINK_COPY.label}</Button>
            </>}
            <Button type="button" variant="outline" disabled={exporting || !hasChapters} onClick={() => void handleDownloadPdf()}>{exporting ? <Loader2 className="animate-spin" aria-hidden /> : <FileDown aria-hidden />}{meta.downloadLabel}</Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-80"><SearchInput id="guide-search" value={query} onChange={setQuery} placeholder={COPY.search} aria-label={COPY.search} /></div>
        {handbookFilters.length > 0 ? (
          <SegmentedTabs label={COPY.handbook} value={handbookView} onChange={(value) => setHandbookOverride(value as GuideHandbookKind)} options={handbookFilters.map((value) => ({ value, label: HANDBOOK_FILTER_LABELS[value] }))} />
        ) : null}
        <span role="status" className="text-sm text-wt-text-muted sm:ml-auto">{COPY.articles(orderedChapters.length)}</span>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
        <GuideContents groups={groupedChapters} activeId={activeChapter} onOpen={setActiveChapterId} />
        <div ref={contentRef} className="min-w-0 max-w-[58rem] flex-1 divide-y divide-wt-border rounded-lg border border-wt-border bg-wt-surface-1">
          {firstPulseId && !query.trim() ? <PulseHighlight firstChapterId={firstPulseId} /> : null}
          {orderedChapters.length === 0 ? (
            <EmptyState title={COPY.noArticles(query)} description={COPY.noArticlesHint} className="border-0" action={<Button type="button" variant="outline" onClick={() => setQuery("")}>{COPY.clearSearch}</Button>} />
          ) : (
            orderedChapters.map((chapter) => <GuideArticle key={chapter.id} chapter={chapter} handbookView={handbookView} />)
          )}
        </div>
      </div>
    </DashboardPageShell>
  );
}
