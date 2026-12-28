import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { GuideFigure } from "@/components/guide/GuideFigure";
import { GuideScreenshot } from "@/components/guide/GuideScreenshot";
import { GUIDE_COPY as COPY } from "@/constants/guide";
import { guideAudienceLabel, type GuideChapter, type GuideHandbookKind } from "@/content/guide/guideContent";

/** One chapter: what it is for, then its steps in order. */
export function GuideArticle({ chapter, handbookView }: { chapter: GuideChapter; handbookView: GuideHandbookKind }) {
  return (
    <article id={`guide-${chapter.id}`} data-guide-chapter={chapter.id} className="scroll-mt-20 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-wt-text">{chapter.title}</h2>
          <p className="text-xs text-wt-text-muted">{guideAudienceLabel(chapter.audience, handbookView)}</p>
        </div>
        {chapter.relatedHref ? (
          <Link href={chapter.relatedHref} aria-label={`${COPY.open}: ${chapter.title}`} className="inline-flex min-h-6 items-center gap-1 text-sm font-medium text-wt-brand hover:underline">{COPY.open}<ArrowUpRight className="size-3.5" aria-hidden /></Link>
        ) : null}
      </div>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-wt-text-muted">{chapter.summary}</p>
      {chapter.figureId ? <GuideFigure figureId={chapter.figureId} /> : null}
      <ol className="mt-5 space-y-5">
        {chapter.steps.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span aria-hidden className="w-5 shrink-0 text-right text-sm font-medium leading-6 tabular-nums text-wt-text-muted">{index + 1}.</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold leading-6 text-wt-text">{step.title}</h3>
              <p className="max-w-[72ch] text-sm leading-6 text-wt-text-muted">{step.body}</p>
              {step.tip ? <p className="mt-2 max-w-[72ch] border-l-2 border-wt-border pl-3 text-sm leading-6 text-wt-text-muted"><span className="font-medium text-wt-text">{COPY.tip}</span> {step.tip}</p> : null}
              {step.shot ? <GuideScreenshot shot={step.shot} /> : null}
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
