import type { GuideHandbookKind } from "@/content/guide/guideContent";

export const HANDBOOK_FILTER_LABELS: Record<GuideHandbookKind, string> = { employee: "Employee", hr: "HR", manager: "Manager", client: "Client" };

export const GUIDE_COPY = {
  documentation: "Documentation",
  documentationAria: "Open WebTrak documentation",
  search: "Search the handbook",
  handbook: "Handbook",
  contents: "Handbook contents",
  noMatches: "No matches.",
  noArticles: (query: string) => `No articles match “${query}”`,
  noArticlesHint: "Try another word, or clear the search to see everything.",
  clearSearch: "Clear search",
  open: "Open in WebTrak",
  tip: "Tip:",
  basicsGroup: "Basics",
  everyoneGroup: "For everyone",
  hrGroup: "HR workflows",
  managerGroup: "Manager workflows",
  clientGroup: "In your space",
  pdfFailed: "Couldn't create the PDF. Please try again.",
  articles: (count: number) => `${count} ${count === 1 ? "article" : "articles"}`,
} as const;
