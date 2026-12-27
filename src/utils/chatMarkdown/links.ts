/** Which addresses a chat message may link to: web pages and email, nothing else (no javascript:, data:, file: or in-app paths). */

const EMAIL = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/;
/** Invisible characters a browser would skip ("java\nscript:"), or that hide where a link leads. */
const HIDDEN = /[\u0000-\u0020\u007f-\u00a0\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/;

/** The address if a message may link to it, otherwise null. */
export function safeChatLink(url: string | null | undefined): string | null {
  const value = (url ?? "").trim();
  if (!value || HIDDEN.test(value)) return null;
  if (/^mailto:/i.test(value)) return value.length > "mailto:".length ? value : null;
  if (!/^https?:\/\//i.test(value)) return null;
  try {
    return new URL(value).hostname ? value : null;
  } catch {
    return null;
  }
}

/** What someone typed as a link, completed: "example.com" gets https://, an email address gets mailto:. Null when it is not one. */
export function completeChatLink(typed: string): string | null {
  const value = typed.trim();
  if (EMAIL.test(value)) return safeChatLink(`mailto:${value}`);
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value)) return safeChatLink(value);
  return /^[^\s/?#]+\.[^\s/?#.]{2,}/.test(value) || /^localhost\b/.test(value) ? safeChatLink(`https://${value}`) : null;
}
