import { DASHBOARD_ROUTES } from "@/constants/routes";

/** Formats the toolbar can switch on and off, in the order it shows them. `keys` are "+"-joined; Mod is Cmd on a Mac, else Ctrl. */
export const CHAT_FORMATS = [
  { id: "bold", label: "Bold", keys: "Mod+B" },
  { id: "italic", label: "Italic", keys: "Mod+I" },
  { id: "underline", label: "Underline", keys: "Mod+U" },
  { id: "strike", label: "Strikethrough", keys: "Mod+Shift+X" },
  { id: "link", label: "Link", keys: "Mod+Shift+U", group: true },
  { id: "orderedList", label: "Numbered list", keys: "Mod+Shift+7", group: true },
  { id: "bulletList", label: "Bulleted list", keys: "Mod+Shift+8" },
  { id: "blockquote", label: "Block quote", keys: "Mod+Shift+9", group: true },
  { id: "code", label: "Code", keys: "Mod+E", group: true },
  { id: "codeBlock", label: "Code block", keys: "Mod+Alt+C" },
  { id: "divider", label: "Divider", keys: "", group: true },
] as const;

export type ChatFormatId = (typeof CHAT_FORMATS)[number]["id"];

/** Level 0 is an ordinary paragraph. */
export const CHAT_TEXT_STYLES = [
  { level: 0, label: "Paragraph", keys: "Mod+Alt+0", className: "text-sm" },
  { level: 1, label: "Big heading", keys: "Mod+Alt+1", className: "text-lg font-bold" },
  { level: 2, label: "Medium heading", keys: "Mod+Alt+2", className: "text-base font-bold" },
  { level: 3, label: "Small heading", keys: "Mod+Alt+3", className: "text-sm font-bold" },
] as const;

export type ChatTextLevel = (typeof CHAT_TEXT_STYLES)[number]["level"];

/** Things people can do from chat, each on its own page. `navId` is the menu entry whose roles decide who sees it. */
export const CHAT_PAGE_SHORTCUTS = [
  { id: "leave", navId: "leave", label: "Apply for leave", href: DASHBOARD_ROUTES.leave },
  { id: "wfh", navId: "wfh", label: "Work from home", href: DASHBOARD_ROUTES.wfh },
  { id: "hours", navId: "timelog", label: "Log hours", href: DASHBOARD_ROUTES.timelog },
  { id: "compoff", navId: "leave", label: "Comp-off", href: `${DASHBOARD_ROUTES.leave}?tab=comp-off` },
  { id: "room", navId: "meeting-rooms", label: "Book a meeting room", href: DASHBOARD_ROUTES["meeting-rooms"] },
  { id: "requests", navId: "leave", label: "My requests", href: `${DASHBOARD_ROUTES.leave}?tab=my` },
  { id: "expense", navId: "expenses", label: "Claim an expense", href: DASHBOARD_ROUTES.expenses },
  { id: "allocations", navId: "my-allocations", label: "My allocations", href: DASHBOARD_ROUTES["my-allocations"] },
  { id: "team", navId: "leave-team", label: "Team leave requests", href: DASHBOARD_ROUTES["leave-team"] },
  { id: "whosout", navId: "whos-out", label: "Who's out", href: DASHBOARD_ROUTES["whos-out"] },
  { id: "bug", navId: "bug-reports", label: "Report a bug", href: DASHBOARD_ROUTES["bug-reports"] },
] as const;

export const CHAT_SHOW_FORMATTING_KEY = "wt-chat-show-formatting";
/** How many people or shortcuts the list shows at once. */
export const CHAT_MENU_SIZE = 8;
export const CHAT_MENU_LIST_ID = "chat-composer-menu";

export const CHAT_COMPOSER_COPY = {
  toolbar: "Formatting",
  textStyle: "Text style",
  showFormatting: "Show formatting",
  hideFormatting: "Hide formatting",
  mention: "Mention someone",
  mentionList: "People in this conversation",
  mentionPeople: "People you can mention",
  shortcuts: "Run a shortcut",
  shortcutList: "Shortcuts",
  goTo: "Go to",
  textCommands: "Add to a message",
  send: "Send now",
  save: "Save",
  cancel: "Cancel",
  addLink: "Add link",
  editLink: "Edit link",
  linkText: "Text",
  linkAddress: "Link",
  linkPlaceholder: "https://example.com",
  linkProblem: "Enter a web address or an email address.",
  removeLink: "Remove link",
} as const;

/** Where a heading inside a message sits in the page's outline: under the conversation's own. */
export const CHAT_HEADING_LEVEL = 3;

/**
 * How a message looks, in the thread and while it is written. Headings in the thread are not real <h1>s (they would upset the
 * page's outline), so they are found by data-level there.
 */
export const CHAT_PROSE_CLASS = [
  "break-words text-sm text-wt-text [overflow-wrap:anywhere]",
  "[&_p]:whitespace-pre-wrap",
  "[&_:is(h1,[data-level='1'])]:text-lg [&_:is(h1,[data-level='1'])]:font-bold [&_:is(h1,[data-level='1'])]:leading-snug",
  "[&_:is(h2,[data-level='2'])]:text-base [&_:is(h2,[data-level='2'])]:font-bold [&_:is(h2,[data-level='2'])]:leading-snug",
  "[&_:is(h3,[data-level='3'])]:text-sm [&_:is(h3,[data-level='3'])]:font-bold",
  "[&_strong]:font-semibold [&_a]:text-[var(--wt-brand)] [&_a]:underline [&_a]:underline-offset-2",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul_ul]:list-[circle]",
  "[&_blockquote]:border-l-4 [&_blockquote]:border-wt-border [&_blockquote]:pl-3 [&_blockquote]:text-wt-text-muted",
  "[&_code]:rounded [&_code]:border [&_code]:border-wt-border [&_code]:bg-wt-surface-2 [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[0.85em]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-wt-border [&_pre]:bg-wt-surface-2 [&_pre]:p-2.5 [&_pre]:whitespace-pre",
  "[&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:[overflow-wrap:normal]",
  "[&_hr]:my-2 [&_hr]:border-wt-border",
  "[&_[data-mention]]:rounded [&_[data-mention]]:bg-[var(--wt-brand-soft)] [&_[data-mention]]:px-0.5 [&_[data-mention]]:font-medium [&_[data-mention]]:text-[var(--wt-brand)]",
].join(" ");
