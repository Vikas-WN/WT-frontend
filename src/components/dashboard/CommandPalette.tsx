"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Dialog } from "@base-ui/react/dialog";
import { useRouter } from "next/navigation";
import { Search, Users, FolderKanban, Building2, ArrowRight, X, Megaphone, CalendarHeart, ClipboardList } from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { GLOBAL_SEARCH_MIN_LENGTH, GLOBAL_SEARCH_QUERY_KEY } from "@/constants/search";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { useSpacesShown } from "@/hooks/spaces/useSpaces";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/dashboard/ui/profile";
import { hrmsService, type SearchHit } from "@/services/hrms.service";
import {
  dashboardNavigation,
  filterVisibleNavigation,
  type NavItem,
} from "@/constants/dashboardNavigation";
import { APP_NAV_FOOTER, APP_NAVIGATION, appBreadcrumb } from "@/constants/sidebarNavigation";
import {
  dashboardHref,
  employeeDirectoryProfilePath,
  DASHBOARD_ROUTES,
} from "@/constants/routes";
import { SHOW_APP_SEARCH } from "@/constants/featureFlags";
import { SHELL_COPY } from "@/constants/shell";
import { cn } from "@/lib/utils";

type PageHit = { id: string; label: string; section: string | null; aliases: string; href: string };
type PaletteItem =
  | { key: string; type: "page"; page: PageHit }
  | { key: string; type: "hit"; hit: SearchHit };

type CommandPaletteContextValue = { open: () => void; close: () => void };

const NOOP_PALETTE: CommandPaletteContextValue = { open: () => {}, close: () => {} };

const CommandPaletteContext = createContext<CommandPaletteContextValue>(NOOP_PALETTE);

/** Returns a no-op palette controller when no provider is mounted, so any
 *  screen that renders the dashboard chrome (e.g. /guide) still works. */
export function useCommandPalette(): CommandPaletteContextValue {
  return useContext(CommandPaletteContext);
}

/** Pages under the names the sidebar gives them. The older names still find them. */
function flattenPages(items: NavItem[]): PageHit[] {
  const out: PageHit[] = [];
  const seen = new Set<string>();
  const push = (id: string, label: string) => {
    const href = dashboardHref(id);
    if (!href || seen.has(id)) return;
    seen.add(id);
    const known = appBreadcrumb(id);
    const name = known?.page ?? label;
    out.push({ id, label: name, section: known?.section ?? null, aliases: `${name} ${known?.title ?? ""} ${label}`.toLowerCase(), href });
  };
  for (const item of items) {
    if (item.kind === "link") push(item.id, item.label);
    else for (const child of item.children) push(child.id, child.label);
  }
  for (const entry of [...APP_NAVIGATION.flatMap((section) => section.entries), ...APP_NAV_FOOTER]) {
    if (entry.alwaysVisible) push(entry.navId, entry.label);
  }
  return out;
}

function hrefForHit(hit: SearchHit): string {
  if (hit.kind === "employee") return employeeDirectoryProfilePath(hit.ref);
  if (hit.kind === "announcement") return `${DASHBOARD_ROUTES.announcements}?announcementId=${encodeURIComponent(hit.ref)}`;
  if (hit.kind === "event") return `${DASHBOARD_ROUTES.events}?eventId=${encodeURIComponent(hit.ref)}`;
  if (hit.kind === "form") return `${DASHBOARD_ROUTES.forms}?formId=${encodeURIComponent(hit.ref)}`;
  if (hit.kind === "project") {
    return `${DASHBOARD_ROUTES.allocation}?project=${encodeURIComponent(hit.ref)}`;
  }
  return `${DASHBOARD_ROUTES.clients}?client=${encodeURIComponent(hit.ref)}`;
}

const HIT_ICON = {
  employee: Users,
  project: FolderKanban,
  client: Building2,
  announcement: Megaphone,
  event: CalendarHeart,
  form: ClipboardList,
} as const;

function HitIcon({ kind }: { kind: SearchHit["kind"] }) {
  const Icon = HIT_ICON[kind];
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-wt-surface-3 text-wt-text-muted">
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

const GROUP_LABEL: Record<SearchHit["kind"], string> = {
  employee: "People",
  project: "Projects",
  client: "Clients",
  announcement: "Announcements",
  event: "Events",
  form: "Forms",
};

/** Split "… · Skills: Python, Django" into a plain lead + skill chips. */
function splitSubtitle(subtitle: string | null | undefined): {
  lead: string;
  skills: string[];
} {
  if (!subtitle) return { lead: "", skills: [] };
  const marker = subtitle.indexOf("Skills: ");
  if (marker === -1) return { lead: subtitle, skills: [] };
  const lead = subtitle.slice(0, marker).replace(/\s*·\s*$/, "").trim();
  const skills = subtitle
    .slice(marker + "Skills: ".length)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return { lead, skills };
}

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const userRoles = useMemo(() => user?.roles ?? [], [user?.roles]);

  // Keep the dialog controls local so typing never changes the dashboard context value.
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const showSpaces = useSpacesShown();
  const pages = useMemo(() => {
    const roles = userRoles.map((r) => r.toUpperCase());
    return flattenPages(
      filterVisibleNavigation(dashboardNavigation, userRoles, {
        hasHrAccess: roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN"),
        hasAccountManagerAccess: roles.includes("ROLE_AM"),
        showExitSurveyNav: true,
        showSpaces,
      })
    );
  }, [userRoles, showSpaces]);

  const open = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);
  const commands = useMemo(() => ({ open, close }), [open, close]);

  // Cmd/Ctrl+K toggles the palette from anywhere.
  useEffect(() => {
    if (!SHOW_APP_SEARCH) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.repeat && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, isOpen, open]);

  const q = query.trim();
  const term = useSearchTerm(query);
  const canSearch = isOpen && q.length >= GLOBAL_SEARCH_MIN_LENGTH && term.length >= GLOBAL_SEARCH_MIN_LENGTH;
  // Cached per term, so going back a letter is instant; a newer term cancels the request before it.
  const search = useQuery({
    queryKey: [GLOBAL_SEARCH_QUERY_KEY, term],
    enabled: canSearch,
    queryFn: async ({ signal }) => (await hrmsService.globalSearch(term, signal)).data ?? null,
    // While a longer version of the same word loads, keep the shorter one's results on screen.
    placeholderData: (previous, previousQuery) => {
      const before = String(previousQuery?.queryKey[1] ?? "");
      return before && term.startsWith(before) ? previous : undefined;
    },
    staleTime: 30_000,
  });
  const status = term !== q ? "loading" : !canSearch ? "idle" : search.isError ? "error" : search.isFetching ? "loading" : "done";

  const pagesShown = useMemo(() => {
    const needle = q.toLowerCase();
    if (!needle) return pages.slice(0, 8);
    return pages.filter((p) => p.aliases.includes(needle)).slice(0, 6);
  }, [pages, q]);

  const results = useMemo((): SearchHit[] => {
    if (!canSearch || !q.startsWith(term) || !search.data) return [];
    const { employees, projects, clients, announcements, events, forms } = search.data;
    return [employees, projects, clients, announcements, events, forms].flatMap((hits) => hits ?? []);
  }, [canSearch, q, search.data, term]);

  const items: PaletteItem[] = useMemo(
    () => [
      ...pagesShown.map((page) => ({ key: `page-${page.id}`, type: "page" as const, page })),
      ...results.map((hit) => ({ key: `${hit.kind}-${hit.id}`, type: "hit" as const, hit })),
    ],
    [pagesShown, results]
  );

  const active = items.length ? Math.min(activeIndex, items.length - 1) : 0;

  const go = useCallback(
    (item: PaletteItem) => {
      const href = item.type === "page" ? item.page.href : hrefForHit(item.hit);
      setIsOpen(false);
      router.push(href);
    },
    [router]
  );

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-idx="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(Math.min(active + 1, Math.max(items.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(Math.max(active - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = items[active];
      if (item) go(item);
    }
  };

  const message =
    q.length === 1
      ? "Keep typing…"
      : status === "loading" && !results.length
        ? "Searching…"
        : status === "error"
          ? "Couldn't run the search. Check your connection and try again."
          : q.length >= 2 && status === "done" && results.length === 0
            ? `Nothing matches "${q}" — try a name, project, announcement, event or form.`
            : q.length === 0 && pagesShown.length === 0
              ? "Search announcements, events, forms and more — plus people, projects and clients where you have access."
              : null;

  const firstResultIndex = pagesShown.length;

  const palette = (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[210] bg-slate-950/40 transition-opacity duration-[var(--wt-duration-fast)] data-starting-style:opacity-0 data-ending-style:opacity-0 dark:bg-black/60" />
        <Dialog.Popup
          initialFocus={inputRef}
          aria-label={SHELL_COPY.searchDialog}
          className={cn(
            "fixed inset-x-0 top-0 z-[211] mx-auto flex h-dvh w-full flex-col overflow-hidden bg-wt-surface-raised pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] text-wt-text outline-none",
            "sm:top-[12dvh] sm:h-auto sm:max-h-[76dvh] sm:max-w-xl sm:rounded-xl sm:border sm:border-wt-border-md sm:py-0 sm:shadow-xl",
            "transition-[opacity,translate] duration-[var(--wt-duration-fast)] ease-out data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:opacity-0"
          )}
        >
          <div className="flex shrink-0 items-center gap-2.5 border-b border-wt-border px-3 py-2">
            <Search className="size-[18px] shrink-0 text-wt-text-muted" aria-hidden />
            <input
              ref={inputRef}
              onKeyDown={onKeyDown}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              role="combobox"
              aria-label={SHELL_COPY.searchDialog}
              aria-expanded={items.length > 0}
              aria-controls="command-palette-results"
              aria-activedescendant={items.length ? `command-palette-${active}` : undefined}
              placeholder={SHELL_COPY.searchShort}
              className="h-9 min-w-0 flex-1 bg-transparent text-lg text-wt-text outline-none placeholder:text-wt-text-faint sm:text-base"
              autoComplete="off"
              spellCheck={false}
            />
            <Dialog.Close
              className="grid size-9 cursor-pointer place-items-center rounded-lg text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text pointer-coarse:size-11"
              aria-label={SHELL_COPY.closeSearch}
            >
              <X className="size-4" aria-hidden />
            </Dialog.Close>
          </div>

          <div
            ref={listRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5"
          >
            <div role="listbox" id="command-palette-results" aria-label="Results">
              {pagesShown.length > 0 ? (
                <p role="presentation" className="px-2 pb-1 pt-1.5 text-xs font-medium text-wt-text-muted">
                  Jump to
                </p>
              ) : null}

              {items.map((item, idx) => {
                const isActive = idx === active;
                if (item.type === "page") {
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      id={`command-palette-${idx}`}
                      aria-selected={isActive}
                      data-idx={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => go(item)}
                      className={cn(
                        "group/row flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors pointer-coarse:min-h-11",
                        isActive
                          ? "bg-wt-brand-soft text-wt-text"
                          : "text-wt-text-muted hover:bg-wt-surface-2/60"
                      )}
                    >
                      <ArrowRight className="size-4 shrink-0 text-wt-text-faint" aria-hidden />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {item.page.label}
                      </span>
                      {item.page.section ? <span className="shrink-0 text-xs text-wt-text-muted">{item.page.section}</span> : null}
                      {isActive ? (
                        <span className="shrink-0 text-xs text-wt-text-muted pointer-coarse:hidden">
                          Enter
                        </span>
                      ) : null}
                    </button>
                  );
                }
                const ri = idx - firstResultIndex;
                const showHeader = ri === 0 || results[ri - 1]?.kind !== item.hit.kind;
                const groupCount = showHeader ? results.filter((r) => r.kind === item.hit.kind).length : 0;
                const { lead, skills } = splitSubtitle(item.hit.subtitle);
                return (
                  <div key={item.key} role="presentation">
                    {showHeader ? (
                      <p role="presentation" className="flex items-center gap-1.5 px-2 pb-1 pt-3 text-xs font-medium text-wt-text-muted">
                        {GROUP_LABEL[item.hit.kind]}
                        <span className="rounded-sm bg-wt-surface-2 px-1.5 text-2xs font-medium text-wt-text-muted">
                          {groupCount}
                        </span>
                      </p>
                    ) : null}
                    <button
                      type="button"
                      role="option"
                      tabIndex={-1}
                      id={`command-palette-${idx}`}
                      aria-selected={isActive}
                      data-idx={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => go(item)}
                      className={cn(
                        "group/row flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left transition-colors pointer-coarse:min-h-11",
                        isActive
                          ? "bg-wt-brand-soft"
                          : "hover:bg-wt-surface-2/60"
                      )}
                    >
                      {item.hit.kind === "employee" ? (
                        <UserAvatar
                          size="md"
                          fallbackName={item.hit.title}
                          profile={{
                            name: item.hit.title,
                            emp_id: item.hit.ref,
                            profile_photo: item.hit.image ?? undefined,
                          }}
                        />
                      ) : (
                        <HitIcon kind={item.hit.kind} />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-wt-text">
                          {item.hit.title}
                        </span>
                        {lead ? (
                          <span className="block truncate text-xs text-wt-text-muted">
                            {lead}
                          </span>
                        ) : null}
                        {skills.length > 0 ? (
                          <span className="mt-0.5 flex flex-wrap gap-1">
                            {skills.map((s) => (
                              <span
                                key={s}
                                className="rounded-sm bg-wt-surface-3 px-1 text-2xs text-wt-text-muted"
                              >
                                {s}
                              </span>
                            ))}
                          </span>
                        ) : null}
                      </span>
                      {item.hit.badge ? (
                        <span className="shrink-0 rounded-md bg-wt-surface-3 px-1.5 py-0.5 text-2xs font-medium text-wt-text-muted">
                          {item.hit.badge}
                        </span>
                      ) : null}
                      <ArrowRight
                        className={cn(
                          "size-4 shrink-0 text-wt-text-faint transition-opacity",
                          isActive ? "opacity-100" : "opacity-0"
                        )}
                        aria-hidden
                      />
                    </button>
                  </div>
                );
              })}
            </div>
            {message ? (
              <p className="px-3 py-8 text-center text-sm text-wt-text-muted">
                {message}
              </p>
            ) : null}
          </div>

          <div className="hidden shrink-0 items-center gap-3 border-t border-wt-border px-4 py-2 text-2xs text-wt-text-muted sm:flex pointer-coarse:hidden">
            <span>
              <kbd className="rounded bg-wt-surface-2 px-1">↑</kbd>{" "}
              <kbd className="rounded bg-wt-surface-2 px-1">↓</kbd> navigate
            </span>
            <span>
              <kbd className="rounded bg-wt-surface-2 px-1">↵</kbd> open
            </span>
            <span>
              <kbd className="rounded bg-wt-surface-2 px-1">esc</kbd> close
            </span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );

  return (
    <CommandPaletteContext.Provider value={commands}>
      {children}
      {palette}
    </CommandPaletteContext.Provider>
  );
}
