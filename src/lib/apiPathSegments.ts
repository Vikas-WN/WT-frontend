/**
 * Path guard for the /api/v1/* BFF proxy. Next.js hands the catch-all route its segments already percent-decoded, so
 * `/api/v1/%2e%2e/metrics` arrives as ["..", "metrics"] and `%2F` arrives inside a segment as "/". Joined raw, those
 * would let a request leave /api/v1 on the backend. Kept free of imports so it can be unit-tested directly.
 */

/** Characters that would change the URL's shape if they reached the upstream path un-encoded. */
const UNSAFE_SEGMENT_CHARS = /[/\\?#\u0000-\u001f\u007f]/;
const DOT_SEGMENTS = new Set([".", ".."]);

/** True when a decoded path segment can't escape or reshape the proxied path. */
export function isSafeApiPathSegment(segment: string): boolean {
  if (!segment || DOT_SEGMENTS.has(segment)) return false;
  return !UNSAFE_SEGMENT_CHARS.test(segment);
}

/**
 * The upstream path below /api/v1 (e.g. "employees/a%40b.com"), each segment re-encoded; null when the path is empty or
 * any segment is unsafe. Blank segments (from "//") are dropped, as the proxy always did.
 */
export function buildSafeApiPath(pathSegments: readonly string[]): string | null {
  const segments = pathSegments.map((segment) => segment.trim()).filter(Boolean);
  if (!segments.length || !segments.every(isSafeApiPathSegment)) return null;
  return segments.map((segment) => encodeURIComponent(segment)).join("/");
}
