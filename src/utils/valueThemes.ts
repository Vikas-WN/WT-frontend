/**
 * Webknot values come in themes (Extreme Ownership, Radical Honesty, ...), held in each value's `evaluation_criteria`.
 * In the self review a theme gets ONE rating and ONE reason, which is saved onto every value in it (the backend and the
 * score still work per value). No imports, so it is unit-tested directly.
 */

export const OTHER_THEME = "Other";
/** A reason must be at least this long to count (same rule as every other rating's reason). */
export const THEME_MIN_COMMENT = 50;
/** The one level that needs no reason (3 = Meets Expectations), as for every self-review rating. */
export const THEME_COMMENT_EXEMPT_LEVEL = 3;

export interface ValueLike {
  id: number;
  title: string;
  evaluation_criteria?: string | null;
}

export interface ValueTheme<V extends ValueLike = ValueLike> {
  /** Stable key for the theme (lower-cased title). */
  key: string;
  title: string;
  /** The first value's id: stands for the whole theme in the checklist and in "What's left" jumps. */
  id: number;
  values: V[];
}

export interface ValueEntry {
  value_id: number;
  rating: number;
  comment: string;
}

/** One theme per distinct `evaluation_criteria`, in first-appearance order; values with none go to "Other". */
export function groupValuesIntoThemes<V extends ValueLike>(values: readonly V[]): ValueTheme<V>[] {
  const themes = new Map<string, ValueTheme<V>>();
  for (const value of values) {
    const title = value.evaluation_criteria?.trim() || OTHER_THEME;
    const key = title.toLowerCase();
    const theme = themes.get(key);
    if (theme) theme.values.push(value);
    else themes.set(key, { key, title, id: value.id, values: [value] });
  }
  return Array.from(themes.values());
}

const explained = (entry: ValueEntry | undefined): boolean =>
  Boolean(entry && entry.rating >= 1 && (entry.rating === THEME_COMMENT_EXEMPT_LEVEL || entry.comment.trim().length >= THEME_MIN_COMMENT));

/** True when EVERY value in the theme has a rating and, except at Meets Expectations, a long-enough reason. */
export function isThemeExplained(theme: ValueTheme, entries: readonly ValueEntry[]): boolean {
  return theme.values.every((value) => explained(entries.find((e) => e.value_id === value.id)));
}

/**
 * What the theme's single rating and reason box shows. It reads the first value that is not yet explained, so a theme
 * that is only partly answered (an older draft, say) shows as unfinished and the next edit completes it; otherwise the
 * first value's answer.
 */
export function themeAnswer(theme: ValueTheme, entries: readonly ValueEntry[]): { rating: number | null; comment: string } {
  const source =
    theme.values.find((value) => !explained(entries.find((e) => e.value_id === value.id))) ?? theme.values[0];
  const entry = entries.find((e) => e.value_id === source.id);
  return { rating: entry && entry.rating >= 1 ? entry.rating : null, comment: entry?.comment ?? "" };
}
