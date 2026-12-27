"use client";

import { useEffect, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Nav {
  label: string;
  onClick: () => void;
}

/**
 * Webknot values: every theme is its own card, laid out side by side on one page, so nothing hides behind tabs. A small header shows overall
 * progress, and Previous / Next hand over to the surrounding flow.
 */
export function ThemeCards<T>({
  themes,
  keyOf,
  titleOf,
  domIdOf,
  isDone,
  render,
  beforeFirst,
  afterLast,
  target,
}: {
  themes: readonly T[];
  keyOf: (theme: T) => string | number;
  titleOf: (theme: T) => string;
  /** The id of the card's element, so "What's left" can scroll to it. */
  domIdOf: (theme: T) => string;
  isDone: (theme: T) => boolean;
  render: (theme: T) => ReactNode;
  beforeFirst?: Nav;
  afterLast?: Nav;
  /** Scroll to the theme holding this unit (from "What's left"). `nonce` makes a repeat request count. */
  target?: { key: string | number; nonce: number } | null;
}) {
  const done = themes.filter(isDone).length;
  const percent = themes.length === 0 ? 0 : Math.round((done / themes.length) * 100);

  // DOM side effect only (scroll a requested card into view); no state is set here.
  useEffect(() => {
    if (!target) return;
    const owner = themes.find((theme) => keyOf(theme) === target.key);
    if (!owner) return;
    const id = window.setTimeout(() => document.getElementById(domIdOf(owner))?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
    return () => window.clearTimeout(id);
    // Re-run only for a new jump request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target?.nonce]);

  return (
    <div className="space-y-4">
      {themes.length > 1 ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <ul className="flex flex-wrap gap-2" aria-label="Themes">
            {themes.map((theme) => (
              <li key={keyOf(theme)}>
                <a
                  href={`#${domIdOf(theme)}`}
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(domIdOf(theme))?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  className={cn(
                    "inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors hover:border-[var(--wt-brand)]/40",
                    isDone(theme) ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-wt-border bg-wt-surface-1 text-wt-text-muted"
                  )}
                >
                  {isDone(theme) ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
                  {titleOf(theme)}
                </a>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex min-w-40 items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wt-surface-3" aria-hidden>
              <div className={cn("h-full rounded-full transition-[width] duration-500", done === themes.length ? "bg-emerald-500" : "bg-[var(--wt-brand)]")} style={{ width: `${percent}%` }} />
            </div>
            <span className="text-xs tabular-nums text-wt-text-muted">
              {done} of {themes.length} done
            </span>
          </div>
        </div>
      ) : null}

      {/* Cards side by side once this area is 48rem wide (a lone last card takes the whole row). Measured on the area,
          not the window: beside the review sidebars a wide window still leaves it narrow. */}
      <div className="@container">
        <div className="grid grid-cols-1 items-stretch gap-4 @3xl:grid-cols-2 @3xl:[&>*:last-child:nth-child(odd)]:col-span-2">
          {themes.map((theme) => (
            <div key={keyOf(theme)} className="min-w-0 [&>*]:h-full">
              {render(theme)}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        {beforeFirst ? (
          <Button type="button" variant="ghost" size="sm" className="min-w-0 max-w-[48%]" onClick={beforeFirst.onClick}>
            <ChevronLeft className="size-4 shrink-0" /> <span className="truncate">{beforeFirst.label}</span>
          </Button>
        ) : (
          <span />
        )}
        {afterLast ? (
          <Button type="button" variant="brand" size="sm" className="min-w-0 max-w-[48%]" onClick={afterLast.onClick}>
            <span className="truncate">{afterLast.label}</span> <ChevronRight className="size-4 shrink-0" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
