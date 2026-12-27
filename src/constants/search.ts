/**
 * How long every search box waits after the last key press before it asks the server. Short enough to feel immediate, long
 * enough that typing a word sends one request instead of one per letter.
 */
export const SEARCH_DELAY_MS = 250;

/** The app-wide search (Cmd/Ctrl+K) starts at two letters: one letter matches almost everything. */
export const GLOBAL_SEARCH_MIN_LENGTH = 2;

export const GLOBAL_SEARCH_QUERY_KEY = "global-search";
