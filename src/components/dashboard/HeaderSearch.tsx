"use client";

import { Search } from "lucide-react";
import { useSyncExternalStore } from "react";

import { useCommandPalette } from "@/components/dashboard/CommandPalette";
import { HEADER_ICON_BUTTON_CLASS } from "@/components/dashboard/ui/sidebarLayout";
import { SHOW_APP_SEARCH } from "@/constants/featureFlags";
import { SHELL_COPY } from "@/constants/shell";
import { modKeyLabel } from "@/lib/keyboard";
import { cn } from "@/lib/utils";

/** One focus target at every width, even when a resize turns the field into an icon. */
export function HeaderSearch() {
  const { open } = useCommandPalette();
  // "Ctrl" during SSR/hydration, then the real platform label — no setState-in-effect, no hydration mismatch.
  const mod = useSyncExternalStore(
    () => () => {},
    () => modKeyLabel(),
    () => "Ctrl"
  );
  const shortcut = mod === "⌘" ? "⌘K" : `${mod}+K`;
  if (!SHOW_APP_SEARCH) return null;
  return (
    <button
      type="button"
      onClick={open}
      aria-label={SHELL_COPY.searchLabel}
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+k Control+k"
      className={cn(
        HEADER_ICON_BUTTON_CLASS,
        "md:w-[30%] md:min-w-56 md:max-w-[26rem] md:gap-2 md:rounded-xl md:border md:border-wt-border md:bg-wt-surface-2 md:px-3 md:text-sm md:transition-colors md:hover:border-wt-border-md md:hover:bg-wt-surface-1 md:active:scale-100 xl:w-[34%]"
      )}
    >
      <Search className="size-[18px] shrink-0 md:size-4" strokeWidth={1.75} aria-hidden />
      <span className="hidden min-w-0 flex-1 truncate text-left md:block">
        {SHELL_COPY.searchShort}
      </span>
      <kbd className="hidden shrink-0 rounded-sm border border-wt-border bg-wt-surface-1 px-1.5 font-sans text-2xs text-wt-text-muted md:block pointer-coarse:hidden">{shortcut}</kbd>
    </button>
  );
}
