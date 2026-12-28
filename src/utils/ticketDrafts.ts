/**
 * Text that was typed but not saved, for as long as this page is open: closing a ticket by accident loses nothing. It is
 * kept in memory only, never in the browser's storage.
 */
const drafts = new Map<string, string>();

export type DraftKey = string;

/** One draft per person, ticket and box. */
export const draftKey = (me: number, spaceKey: string, ticket: number, box: string): DraftKey => `${me}/${spaceKey}/${ticket}/${box}`;
export const readDraft = (key: DraftKey): string | undefined => drafts.get(key);
export const dropDraft = (key: DraftKey): void => void drafts.delete(key);

/** Text that is the same as what is saved, or empty, is no draft. */
export function keepDraft(key: DraftKey, text: string, saved = ""): void {
  if (text.trim() && text !== saved) drafts.set(key, text);
  else drafts.delete(key);
}
