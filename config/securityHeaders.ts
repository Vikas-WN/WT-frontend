/**
 * What the browser may do on WebTrak's pages. Used by next.config.ts, tested in scripts/tests/securityHeaders.test.mjs.
 *
 * `'unsafe-inline'` for scripts is needed: Next.js writes small scripts into each page, and the theme is set before the
 * first paint. Every other source of scripts stays closed.
 */
type Header = { key: string; value: string };
type HeaderRule = { source: string; headers: Header[] };

type Options = {
  /** `next dev` needs eval and a WebSocket to reload changed code. */
  development: boolean;
  /** Only in development the browser may talk to the API directly. */
  apiBaseUrl?: string;
};

function origin(url: string | undefined): string[] {
  if (!url) return [];
  try {
    return [new URL(url).origin];
  } catch {
    return [];
  }
}

function policy(directives: Record<string, string[]>): string {
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

function pagePolicy({ development, apiBaseUrl }: Options): Record<string, string[]> {
  return {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(development ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "font-src": ["'self'", "data:"],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "connect-src": ["'self'", ...(development ? ["ws:", ...origin(apiBaseUrl)] : [])],
    "worker-src": ["'self'", "blob:"],
    "frame-src": ["'self'", "blob:"],
    "frame-ancestors": ["'self'"],
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
  };
}

/** The documentation is a finished site of its own (MkDocs): it loads its fonts and diagrams from these places. */
function documentationPolicy(options: Options): Record<string, string[]> {
  const page = pagePolicy(options);
  return {
    ...page,
    "script-src": [...page["script-src"], "https://unpkg.com"],
    "style-src": [...page["style-src"], "https://fonts.googleapis.com"],
    "font-src": [...page["font-src"], "https://fonts.gstatic.com"],
  };
}

const EVERYWHERE: Header[] = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/** A later rule wins over an earlier one with the same header. */
export function securityHeaders(options: Options): HeaderRule[] {
  const csp = (directives: Record<string, string[]>): Header[] => [
    { key: "Content-Security-Policy", value: policy(directives) },
  ];
  return [
    { source: "/:path*", headers: EVERYWHERE },
    // Answers of the API are data and files, not pages.
    { source: "/((?!api/).*)", headers: csp(pagePolicy(options)) },
    { source: "/documentation/:path*", headers: csp(documentationPolicy(options)) },
  ];
}
