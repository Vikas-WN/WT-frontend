"use client";

import { Plus } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { POLICY_COPY as COPY } from "@/constants/policies";
import type { WikiSpaceView } from "@/hooks/wiki/useWikiSpace";
import type { WikiPageSummary } from "@/types/wiki";
import { formatApiDateDisplay } from "@/utils/apiDate";

/** Most documents start with their own title; the line below it needn't say it again. */
const beginningOf = ({ title, excerpt }: WikiPageSummary) => (excerpt?.startsWith(title) ? excerpt.slice(title.length).trim() : excerpt);

function PolicyRow({ page, onRead }: { page: WikiPageSummary; onRead: (id: number) => void }) {
  const beginning = beginningOf(page);
  return (
    <li onClick={() => onRead(page.id)} className="flex cursor-pointer flex-wrap items-baseline gap-x-6 gap-y-1 px-4 py-3 text-sm hover:bg-wt-surface-2">
      <div className="min-w-0 flex-1 basis-64">
        <button type="button" className="min-h-6 max-w-full break-words text-left font-medium text-wt-text hover:underline">{page.title}</button>
        {beginning ? <p className="truncate text-wt-text-muted">{beginning}</p> : null}
      </div>
      <p className="shrink-0 text-xs text-wt-text-muted">{[page.category, COPY.updated(formatApiDateDisplay(page.updated_at), null)].filter(Boolean).join(" · ")}</p>
    </li>
  );
}

/** Every document as one line: its title, how it starts, and when it last changed. */
export function PolicyList({ view }: { view: WikiSpaceView }) {
  const { list } = view;
  const isEmpty = list.items.length === 0;
  const categories = [{ value: "", label: COPY.allCategories }, ...view.categories.map((value) => ({ value, label: value }))];
  return (
    <ManagementListCard
      title={COPY.title}
      description={COPY.description}
      headerAction={
        <div className="flex items-center gap-2">
          <RefreshIconButton onClick={view.refresh} loading={list.status === "loading"} label={COPY.refresh} />
          {view.canWrite ? <Button variant="brand" onClick={() => view.edit(null)}><Plus aria-hidden /> {COPY.add}</Button> : null}
        </div>
      }
      toolbar={
        <ListToolbar
          className="wt-flush border-0 p-0"
          search={<SearchInput id="policy-search" value={view.searchInput} onChange={view.setSearchInput} placeholder={COPY.search} aria-label={COPY.search} />}
          filters={<ToolbarFilterSelect value={view.category} onChange={view.setCategory} options={categories} aria-label={COPY.category} className="sm:w-48" />}
          activeFilters={view.category ? 1 : 0}
          count={list.loaded ? COPY.count(list.items.length) : null}
        />
      }
    >
      {list.status === "error" ? (
        <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={view.refresh}>{COPY.retry}</Button>} />
      ) : list.loaded && isEmpty && view.filtered ? (
        <EmptyState title={COPY.noMatchTitle} description={COPY.noMatchDescription} action={<Button variant="outline" onClick={view.clear}>{COPY.clear}</Button>} />
      ) : (
        <ManagementListContent isLoading={!list.loaded} isEmpty={isEmpty} emptyTitle={COPY.emptyTitle} emptyDescription={view.canWrite ? COPY.emptyWriter : COPY.emptyReader}>
          <ul className="wt-flush divide-y divide-wt-border">{list.items.map((page) => <PolicyRow key={page.id} page={page} onRead={view.read} />)}</ul>
        </ManagementListContent>
      )}
    </ManagementListCard>
  );
}
