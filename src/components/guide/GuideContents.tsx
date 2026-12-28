import { GUIDE_COPY as COPY } from "@/constants/guide";
import type { GuideChapter } from "@/content/guide/guideContent";
import { cn } from "@/lib/utils";

interface GuideContentsProps {
  groups: readonly { key: string; heading: string; chapters: GuideChapter[] }[];
  activeId: string | null;
  onOpen: (id: string) => void;
}

/** The list of chapters. It stays in view beside the text on a wide screen and folds away on a phone. */
export function GuideContents({ groups, activeId, onOpen }: GuideContentsProps) {
  const list = groups.length === 0 ? (
    <p className="text-sm text-wt-text-muted">{COPY.noMatches}</p>
  ) : (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.key}>
          <p className="mb-1 px-3 text-xs font-medium text-wt-text-muted">{group.heading}</p>
          <ul>
            {group.chapters.map((chapter) => {
              const active = activeId === chapter.id;
              return (
                <li key={chapter.id}>
                  <a
                    href={`#guide-${chapter.id}`}
                    onClick={() => onOpen(chapter.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn("block border-l-2 py-1.5 pl-3 pr-2 text-sm leading-snug", active ? "border-wt-brand font-medium text-wt-text" : "border-wt-border text-wt-text-muted hover:text-wt-text")}
                  >
                    {chapter.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
  return (
    <>
      <details className="rounded-lg border border-wt-border bg-wt-surface-1 lg:hidden">
        <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium text-wt-text">{COPY.contents}</summary>
        <nav aria-label={COPY.contents} className="border-t border-wt-border px-3 py-3">{list}</nav>
      </details>
      <nav aria-label={COPY.contents} className="hidden lg:sticky lg:top-4 lg:block lg:max-h-[calc(100dvh-6rem)] lg:w-60 lg:shrink-0 lg:overflow-y-auto">{list}</nav>
    </>
  );
}
