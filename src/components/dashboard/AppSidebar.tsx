"use client";

import { ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore, type KeyboardEvent } from "react";

import { SidebarLink } from "@/components/dashboard/shell/SidebarLink";
import { SidebarNested } from "@/components/dashboard/shell/SidebarNested";
import {
  HEADER_ICON_BUTTON_CLASS,
  SIDEBAR_BACKDROP_CLASS,
} from "@/components/dashboard/ui/sidebarLayout";
import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import type { NavItem } from "@/constants/dashboardNavigation";
import { SHOW_PULSE_NAV } from "@/constants/featureFlags";
import { dashboardHref } from "@/constants/routes";
import { SHELL_COPY } from "@/constants/shell";
import { APP_NAV_FOOTER, APP_NAVIGATION, type AppNavEntry } from "@/constants/sidebarNavigation";
import type { SidebarBadges } from "@/hooks/navigation/useSidebarBadges";
import { useSidebarPrefetch } from "@/hooks/navigation/useSidebarPrefetch";
import { useClosedSidebarSections, useSidebarCollapsed } from "@/lib/sidebarPreference";
import { cn } from "@/lib/utils";

const DESKTOP_QUERY = "(min-width: 64rem)";
const FOCUSABLE = 'a[href],button:not(:disabled),input,select,[tabindex="0"]';

function subscribeDesktop(update: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/** Every page id the signed-in role may open, from the role-filtered navigation the rest of the app already computes. */
function visibleIds(navigation: NavItem[]): Set<string> {
  const ids = new Set<string>();
  for (const item of navigation) {
    ids.add(item.id);
    if (item.kind === "group" || item.kind === "expandable") for (const child of item.children) ids.add(child.id);
  }
  return ids;
}

interface Props {
  visibleNavigation: NavItem[];
  activeSection: string;
  isLearningRoute: boolean;
  isNavChildActive: (navId: string) => boolean;
  badges: SidebarBadges;
  mobileNavOpen: boolean;
  closeMobileNav: () => void;
  canAccessProfile: boolean;
}

/** The workspace navigation: groups of pages this role may open. A rail of icons when collapsed, a drawer on small screens. */
export function AppSidebar({ visibleNavigation, activeSection, isLearningRoute, isNavChildActive, badges, mobileNavOpen, closeMobileNav, canAccessProfile }: Props) {
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const [closedSections, toggleSection] = useClosedSidebarSections();
  const prefetch = useSidebarPrefetch();
  const isDesktop = useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => true);
  const asideRef = useRef<HTMLElement>(null);
  const rail = isDesktop && collapsed;
  const drawerOpen = !isDesktop && mobileNavOpen;

  // Move focus with the drawer, including when it closes with Escape.
  useEffect(() => {
    if (isDesktop && mobileNavOpen) closeMobileNav();
    if (!drawerOpen) return;
    const trigger = document.getElementById("open-navigation");
    asideRef.current?.querySelector<HTMLButtonElement>("[data-close-nav]")?.focus({ preventScroll: true });
    return () => trigger?.focus({ preventScroll: true });
  }, [drawerOpen, isDesktop, mobileNavOpen, closeMobileNav]);
  // Keep the current page's entry in view after a jump from search or a link.
  useEffect(() => {
    asideRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [activeSection, rail]);

  const allowed = visibleIds(visibleNavigation);
  const isAllowed = (entry: AppNavEntry) => {
    if (entry.navId === "pulse" && !SHOW_PULSE_NAV) return false;
    if (entry.alwaysVisible) return canAccessProfile || entry.navId !== "profile";
    return allowed.has(entry.navId);
  };
  const isActive = (entry: AppNavEntry) => {
    if (entry.navId === "learning") return isLearningRoute;
    if (entry.navId === "profile") return activeSection === "profile";
    return !isLearningRoute && isNavChildActive(entry.navId);
  };
  const trapFocus = (event: KeyboardEvent) => {
    if (!drawerOpen || event.key !== "Tab") return;
    const controls = Array.from(asideRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((el) => el.getClientRects().length > 0);
    const edge = event.shiftKey ? controls[0] : controls.at(-1);
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
  };
  const renderEntry = (entry: AppNavEntry) => {
    if (!entry.children) {
      return <SidebarLink key={entry.navId} entry={entry} href={dashboardHref(entry.navId)} active={isActive(entry)} count={entry.badge ? badges[entry.badge] : null} rail={rail} onNavigate={closeMobileNav} />;
    }
    const items = entry.children.filter((child) => allowed.has(child.navId));
    if (!items.length) return null;
    return <SidebarNested key={entry.navId} entry={entry} items={items} activeSection={activeSection} rail={rail} onExpandRail={() => setCollapsed(false)} onNavigate={closeMobileNav} />;
  };

  return (
    <>
      <div aria-hidden onClick={closeMobileNav} className={cn(SIDEBAR_BACKDROP_CLASS, !drawerOpen && "pointer-events-none opacity-0")} />
      <aside
        {...prefetch}
        id="workspace-navigation"
        ref={asideRef}
        inert={!isDesktop && !mobileNavOpen}
        role={drawerOpen ? "dialog" : undefined}
        aria-modal={drawerOpen || undefined}
        aria-label={SHELL_COPY.workspace}
        onKeyDown={trapFocus}
        data-collapsed={rail}
        className={cn(
          "wt-appsidebar z-40 flex h-dvh shrink-0 flex-col overflow-hidden border-r border-[var(--wt-sidebar-border)] bg-[var(--wt-sidebar-bg)]",
          "max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:w-[min(86vw,280px)]",
          mobileNavOpen ? "max-lg:shadow-xl" : "max-lg:pointer-events-none max-lg:-translate-x-full"
        )}
      >
        <div className="wt-header-row justify-between pl-2 pr-2.5">
          <WebTrakBrand variant="sidebar" compact={rail} onNavigate={closeMobileNav} className="h-11 shrink-0 px-1.5" />
          <button data-close-nav type="button" onClick={closeMobileNav} aria-label={SHELL_COPY.closeNavigation} className={cn(HEADER_ICON_BUTTON_CLASS, "lg:hidden")}><X className="size-5" aria-hidden /></button>
        </div>

        <nav className="wt-sidebar-nav min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-2.5 py-2.5" aria-label={SHELL_COPY.navigation}>
          {APP_NAVIGATION.map((section) => {
            const entries = section.entries.filter((entry) => (entry.children ? entry.children.some((child) => allowed.has(child.navId)) : isAllowed(entry)));
            if (!entries.length) return null;
            const listId = `navigation-${section.id}`;
            const closed = !rail && Boolean(section.label) && closedSections.includes(section.id);
            return (
              <div key={section.id}>
                {section.label ? (
                  <div className={cn("flex transition-[height] duration-[var(--wt-duration-slow)]", rail ? "h-4 items-center" : "h-9 items-end pointer-coarse:h-13")}>
                    {rail ? <span aria-hidden className="h-px w-full bg-[var(--wt-sidebar-border)]" /> : (
                      <button type="button" aria-expanded={!closed} aria-controls={listId} onClick={() => toggleSection(section.id)} className="group flex h-6 w-full cursor-pointer items-center gap-1 rounded-md px-3 text-left text-xs font-semibold text-[var(--wt-sidebar-text-muted)] hover:text-[var(--wt-sidebar-text)] pointer-coarse:h-10">
                        <span className="flex-1 truncate">{section.label}</span>
                        <ChevronRight aria-hidden className={cn("size-3.5 transition-[rotate,opacity]", closed ? "opacity-100" : "rotate-90 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")} />
                      </button>
                    )}
                  </div>
                ) : null}
                <div id={listId} hidden={closed} className="space-y-px">{entries.map(renderEntry)}</div>
              </div>
            );
          })}
        </nav>

        <div className="shrink-0 space-y-px border-t border-[var(--wt-sidebar-border)] px-2.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
          {APP_NAV_FOOTER.filter(isAllowed).map(renderEntry)}
        </div>
      </aside>
    </>
  );
}
