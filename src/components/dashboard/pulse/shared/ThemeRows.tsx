"use client";

import { useEffect, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import { choiceClass, ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { Button } from "@/components/ui/button";

interface Nav {
  label: string;
  onClick: () => void;
}

/**
 * Webknot values: every theme is a row of one page, so nothing hides behind tabs. A small header shows overall
 * progress, and Previous / Next hand over to the surrounding flow.
 */
export function ThemeRows<T>({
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
  /** The id of the row's element, so "What's left" can scroll to it. */
  domIdOf: (theme: T) => string;
  isDone: (theme: T) => boolean;
  render: (theme: T) => ReactNode;
  beforeFirst?: Nav;
  afterLast?: Nav;
  /** Scroll to the theme holding this unit (from "What's left"). `nonce` makes a repeat request count. */
  target?: { key: string | number; nonce: number } | null;
}) {
  const done = themes.filter(isDone).length;

  // DOM side effect only (scroll a requested row into view); no state is set here.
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
          <ul className="-ml-1 flex flex-wrap gap-1" aria-label="Themes">
            {themes.map((theme) => (
              <li key={keyOf(theme)}>
                <a
                  href={`#${domIdOf(theme)}`}
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(domIdOf(theme))?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  className={choiceClass(false)}
                >
                  {isDone(theme) ? <Check className="size-3.5 text-wt-success" aria-hidden /> : null}
                  {titleOf(theme)}
                </a>
              </li>
            ))}
          </ul>
          <span className="ml-auto text-sm tabular-nums text-wt-text-muted">{done} of {themes.length} done</span>
        </div>
      ) : null}

      <div className={ROWS_PANE_CLASS}>{themes.map((theme) => <div key={keyOf(theme)}>{render(theme)}</div>)}</div>

      <div className="flex items-center justify-between gap-3">
        {beforeFirst ? (
          <Button type="button" variant="ghost" className="min-w-0 max-w-[48%]" onClick={beforeFirst.onClick}>
            <ChevronLeft className="size-4 shrink-0" /> <span className="truncate">{beforeFirst.label}</span>
          </Button>
        ) : (
          <span />
        )}
        {afterLast ? (
          <Button type="button" className="min-w-0 max-w-[48%]" onClick={afterLast.onClick}>
            <span className="truncate">{afterLast.label}</span> <ChevronRight className="size-4 shrink-0" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
