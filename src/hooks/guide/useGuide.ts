"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { GUIDE_COPY } from "@/constants/guide";
import {
  availableHandbookFilters,
  filterChaptersForHandbook,
  filterChaptersForRoles,
  guideAudienceLabel,
  GUIDE_CHAPTERS,
  handbookMeta,
  resolvePrimaryHandbook,
  type GuideAudience,
  type GuideHandbookKind,
} from "@/content/guide/guideContent";
import { PULSE_HANDBOOK_COPY } from "@/content/guide/pulseChapters";
import { useAuth } from "@/context/AuthContext";
import { notifyError } from "@/lib/notify";
import { isClientAccount } from "@/utils/clientAccount";
import { exportGuidePdf } from "@/utils/guide/exportGuidePdf";

const AUDIENCE_GROUP_ORDER: GuideAudience[] = ["shared", "hr", "manager", "client"];

function groupHeading(audience: GuideAudience, handbook: GuideHandbookKind): string {
  if (audience === "shared") return handbook === "employee" ? GUIDE_COPY.basicsGroup : GUIDE_COPY.everyoneGroup;
  if (audience === "client") return GUIDE_COPY.clientGroup;
  if (audience === "hr") return GUIDE_COPY.hrGroup;
  return GUIDE_COPY.managerGroup;
}

/** The handbook for the reader's roles: which chapters show, how they are grouped, the one in view, and the PDF. */
export function useGuide() {
  const { hasHrAccess, hasManagerAccess, hasDmAccess } = useDashboardAccess();
  const isClient = isClientAccount(useAuth().user?.roles);

  const primaryHandbook = useMemo(
    () => resolvePrimaryHandbook({ isClient, hasHrAccess, hasManagerAccess, hasDmAccess }),
    [isClient, hasHrAccess, hasManagerAccess, hasDmAccess]
  );

  const handbookFilters = useMemo(
    () => availableHandbookFilters({ hasHrAccess, hasManagerAccess, hasDmAccess }),
    [hasHrAccess, hasManagerAccess, hasDmAccess]
  );

  // Nullable override so we never need an effect to "reset" the view when the
  // resolved primary handbook arrives after role data loads.
  const [handbookOverride, setHandbookOverride] = useState<GuideHandbookKind | null>(null);
  const handbookView =
    handbookOverride && handbookFilters.includes(handbookOverride)
      ? handbookOverride
      : primaryHandbook;

  // The search words, the chapter in view, and whether the PDF is being made.
  const [query, setQuery] = useState("");
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const roleVisible = useMemo(
    () =>
      filterChaptersForRoles(GUIDE_CHAPTERS, { isClient, hasHrAccess, hasManagerAccess, hasDmAccess }),
    [isClient, hasHrAccess, hasManagerAccess, hasDmAccess]
  );

  const handbookChapters = useMemo(
    () => filterChaptersForHandbook(roleVisible, handbookView),
    [roleVisible, handbookView]
  );

  const meta = handbookMeta(handbookView);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return handbookChapters;
    return handbookChapters.filter((chapter) => {
      const haystack = [
        chapter.title,
        chapter.summary,
        guideAudienceLabel(chapter.audience, handbookView),
        ...chapter.steps.map((s) => `${s.title} ${s.body} ${s.tip ?? ""}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, handbookChapters, handbookView]);

  // Pulse has its own group at the top; everything else is grouped by who it is for.
  const groupedChapters = useMemo(() => {
    const pulse = { key: "pulse", heading: PULSE_HANDBOOK_COPY.groupHeading, chapters: filteredChapters.filter((c) => c.topic === "pulse") };
    const byAudience = AUDIENCE_GROUP_ORDER.map((audience) => ({
      key: audience,
      heading: groupHeading(audience, handbookView),
      chapters: filteredChapters.filter((c) => !c.topic && c.audience === audience),
    }));
    return [pulse, ...byAudience].filter((group) => group.chapters.length > 0);
  }, [filteredChapters, handbookView]);
  // The reading column follows the contents list.
  const orderedChapters = groupedChapters.flatMap((group) => group.chapters);
  const firstPulseId = orderedChapters.find((c) => c.topic === "pulse")?.id;

  // Active chapter for the contents rail. Derived so an empty / changed result
  // set never needs a state-sync effect.
  const activeChapter =
    (activeChapterId && filteredChapters.some((c) => c.id === activeChapterId)
      ? activeChapterId
      : orderedChapters[0]?.id) ?? null;

  // Scroll spy, which watches the browser and not React: highlight the chapter nearest the top of the reading column.
  const contentRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const sections = Array.from(
      root.querySelectorAll<HTMLElement>("[data-guide-chapter]")
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveChapterId(visible[0].target.getAttribute("data-guide-chapter"));
        }
      },
      { rootMargin: "-88px 0px -70% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [filteredChapters]);

  async function handleDownloadPdf() {
    const chapters = filterChaptersForHandbook(roleVisible, handbookView);
    if (!chapters.length) return;
    setExporting(true);
    try {
      await exportGuidePdf(chapters, handbookView);
    } catch {
      notifyError(GUIDE_COPY.pdfFailed);
    } finally {
      setExporting(false);
    }
  }

  return {
    isClient, meta, handbookView, handbookFilters, setHandbookOverride, query, setQuery, exporting, handleDownloadPdf,
    hasChapters: handbookChapters.length > 0, groupedChapters, orderedChapters, firstPulseId, activeChapter, setActiveChapterId, contentRef,
  };
}
