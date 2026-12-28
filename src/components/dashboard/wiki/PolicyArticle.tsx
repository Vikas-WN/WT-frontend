"use client";

import { ArrowLeft, Pencil, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WikiContentView } from "@/components/dashboard/wiki/WikiContentView";
import { Button } from "@/components/ui/button";
import { POLICY_COPY as COPY } from "@/constants/policies";
import type { WikiSpaceView } from "@/hooks/wiki/useWikiSpace";
import { formatApiDateDisplay } from "@/utils/apiDate";

/** One document to read, in a column narrow enough for long text. */
export function PolicyArticle({ view }: { view: WikiSpaceView }) {
  const { status, data } = view.page;
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <Button variant="ghost" size="sm" className="-ml-2" onClick={view.toList}><ArrowLeft aria-hidden /> {COPY.back}</Button>
      {status === "loading" && !data ? (
        <FormFieldsSkeleton rows={6} />
      ) : !data ? (
        <EmptyState title={COPY.pageFailed} action={<Button variant="outline" onClick={view.refresh}>{COPY.retry}</Button>} />
      ) : (
        <article>
          <PageHero
            raw
            title={data.title}
            description={[data.category, COPY.updated(formatApiDateDisplay(data.updated_at), data.updated_by_email)].filter(Boolean).join(" · ")}
            action={
              view.canWrite ? (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => view.edit(data)}><Pencil aria-hidden /> {COPY.edit}</Button>
                  <Button variant="outline" onClick={() => view.askRemove(data)}><Trash2 className="text-wt-danger" aria-hidden /> {COPY.remove}</Button>
                </div>
              ) : undefined
            }
          />
          <div className="mt-5 border-t border-wt-border pt-5"><WikiContentView content={data.content} /></div>
          <p className="mt-8 border-t border-wt-border pt-3 text-xs text-wt-text-muted">{COPY.writtenBy(data.author_email)}</p>
        </article>
      )}
    </div>
  );
}
