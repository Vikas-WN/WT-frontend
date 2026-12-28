"use client";

import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";

import { SentListPage } from "@/components/audience/SentListPage";
import { AnnouncementComposerDialog } from "@/components/dashboard/announcements/AnnouncementComposerDialog";
import { AnnouncementPanel } from "@/components/dashboard/announcements/AnnouncementPanel";
import { AnnouncementRows } from "@/components/dashboard/announcements/AnnouncementRows";
import { PollResultsPanel } from "@/components/dashboard/announcements/PollResultsPanel";
import { PostedAnnouncements } from "@/components/dashboard/announcements/PostedAnnouncements";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { ANNOUNCEMENT_COPY as COPY } from "@/constants/announcements";
import { ANNOUNCEMENT_CATEGORY_OPTIONS } from "@/constants/contentCategories";
import { useAnnouncementsPage } from "@/hooks/announcements/useAnnouncementsPage";

const CATEGORIES = { label: COPY.categoryLabel, options: [{ value: "", label: COPY.allCategories }, ...ANNOUNCEMENT_CATEGORY_OPTIONS.map(({ value, label }) => ({ value, label }))] };

function AnnouncementsView({ linkedId }: { linkedId: number | null }) {
  const view = useAnnouncementsPage(linkedId);
  const posted = view.tab === "posted";
  return (
    <>
      <SentListPage
        id="announcements"
        title={COPY.pageTitle}
        description={COPY.pageDescription}
        action={view.canPost ? <Button variant="brand" onClick={() => view.setComposing(true)}><Plus aria-hidden /> {COPY.compose}</Button> : undefined}
        tabs={view.tabs}
        tab={view.tab}
        onTab={view.setTab}
        filters={view.filters}
        searchLabel={COPY.searchPlaceholder}
        categories={CATEGORIES}
        onClear={view.filters.clear}
        query={view.query}
        count={COPY.count}
        empty={posted ? { title: COPY.emptyPostedTitle, description: COPY.emptyPostedDescription } : { title: COPY.emptyFeedTitle, description: COPY.emptyFeedDescription }}
        notice={view.linkGone ? <EmptyState variant="inline" title={COPY.linkGone} /> : null}
      >
        {posted ? (
          <PostedAnnouncements items={view.items} busy={view.updating} onOpen={view.read} onVotes={view.setVotesOf} onUpdate={(id, payload) => view.update({ id, payload })} />
        ) : (
          <AnnouncementRows items={view.items} onOpen={view.read} />
        )}
      </SentListPage>
      {view.reading ? <AnnouncementPanel announcement={view.reading} posted={posted} onClose={view.closeReading} /> : null}
      {view.votesOf !== null ? <PollResultsPanel announcementId={view.votesOf} onClose={() => view.setVotesOf(null)} /> : null}
      {view.composing ? <AnnouncementComposerDialog onClose={() => view.setComposing(false)} /> : null}
    </>
  );
}

export function AnnouncementsPageClient() {
  const linkedId = Number(useSearchParams().get("announcementId")) || null;
  // A new link starts a fresh view, so it opens its own announcement.
  return <AnnouncementsView key={linkedId ?? "all"} linkedId={linkedId} />;
}
