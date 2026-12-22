"use client";

import { ParamsTable, StatusTable } from "@/components/api-docs/ParamsTable";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  INTEGRATIONS_BASE_PATH,
  INTEGRATIONS_ENDPOINTS,
  INTEGRATIONS_NAV,
  type IntegrationsEndpoint,
} from "@/components/integrations-api/integrationsSections";
import { cn } from "@/lib/utils";

function MethodBadge({ method }: { method: IntegrationsEndpoint["method"] }) {
  const tone =
    method === "GET"
      ? "bg-emerald-100 text-emerald-800"
      : method === "POST"
        ? "bg-sky-100 text-sky-800"
        : method === "PUT"
          ? "bg-amber-100 text-amber-900"
          : "bg-rose-100 text-rose-800";
  return (
    <span className={cn("rounded px-2 py-0.5 text-[11px] font-bold tracking-wide", tone)}>
      {method}
    </span>
  );
}

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <rect x="4.5" y="1" width="7.5" height="8.5" rx="1.2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1 4.5h1.5M1 4.5V12H8.5v-1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M2 6.5l3.5 3.5 5.5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CodeBlock({ title, children }: { title?: string; children: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable
    }
  }, [children]);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-800/80">
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2">
        {title ? (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </span>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy to clipboard"
          className="flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-200"
        >
          {copied ? (
            <>
              <CheckIcon />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <CopyIcon />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto bg-[#0f172a] p-4 text-[13px] leading-relaxed text-slate-100">
        <code>{children}</code>
      </pre>
    </div>
  );
}

function EndpointSection({
  id,
  endpoint,
  resolveUrl,
}: {
  id: string;
  endpoint: IntegrationsEndpoint;
  resolveUrl: (template: string) => string;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-slate-200/80 pt-10 first:border-t-0 first:pt-0">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <MethodBadge method={endpoint.method} />
        <code className="rounded-md bg-slate-100 px-2.5 py-1 text-sm text-slate-800">
          {endpoint.path}
        </code>
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 capitalize">
        {id.replace(/-/g, " ")}
      </h2>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">{endpoint.description}</p>
      {endpoint.scope ? (
        <p className="mt-2 text-sm text-slate-500">
          Required access: <span className="font-medium text-slate-700">{endpoint.scope}</span>
        </p>
      ) : null}
      {endpoint.queryParams?.length ? (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-900">Query parameters</h3>
          <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Param</th>
                  <th className="px-4 py-2.5 font-semibold">Type</th>
                  <th className="px-4 py-2.5 font-semibold">Required</th>
                  <th className="px-4 py-2.5 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody>
                {endpoint.queryParams.map((param) => (
                  <tr key={param.name} className="border-t border-slate-200">
                    <td className="px-4 py-2.5 font-mono text-[13px] text-violet-700">{param.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{param.type}</td>
                    <td className="px-4 py-2.5 text-slate-600">{param.required ? "Yes" : "No"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{param.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
      {endpoint.headerParams?.length ? <ParamsTable title="Headers" rows={endpoint.headerParams} /> : null}
      {endpoint.bodyParams?.length ? <ParamsTable title="Request body (JSON)" rows={endpoint.bodyParams} /> : null}
      {endpoint.exampleRequest ? (
        <div className="mt-6 space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Example request</h3>
          <CodeBlock title="bash">{resolveUrl(endpoint.exampleRequest)}</CodeBlock>
        </div>
      ) : null}
      {endpoint.exampleResponse ? (
        <div className="mt-6 space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Example response</h3>
          <CodeBlock title="json">{endpoint.exampleResponse}</CodeBlock>
        </div>
      ) : null}
      {endpoint.statusCodes?.length ? <StatusTable title="Status codes" rows={endpoint.statusCodes} /> : null}
    </section>
  );
}

export function IntegrationsApiPage() {
  const [origin, setOrigin] = useState("");
  const sectionIds = useMemo(
    () => INTEGRATIONS_NAV.flatMap((group) => group.items.map((item) => item.id)),
    []
  );
  const [activeId, setActiveId] = useState(sectionIds[0] ?? "overview");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  // Resolves {{ORIGIN}} and {{BASE_URL}} placeholders in curl template strings.
  // Falls back to relative paths until the browser origin is known (SSR/hydration).
  const resolveUrl = useCallback(
    (template: string) =>
      template
        .replace(/\{\{ORIGIN\}\}/g, origin || "")
        .replace(/\{\{BASE_URL\}\}/g, origin ? `${origin}${INTEGRATIONS_BASE_PATH}` : INTEGRATIONS_BASE_PATH),
    [origin]
  );

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (!element) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveId(id);
          });
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0.1 }
      );
      observer.observe(element);
      observers.push(observer);
    });
    return () => observers.forEach((observer) => observer.disconnect());
  }, [sectionIds]);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
  }, []);

  const curlBaseUrl = origin ? `${origin}${INTEGRATIONS_BASE_PATH}` : INTEGRATIONS_BASE_PATH;

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/dashboard" className="flex shrink-0 items-center gap-3" aria-label="WebTrak home">
              <span className="flex size-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
                <Image
                  src="/webtrak-logo.png"
                  alt="WebTrak"
                  width={36}
                  height={36}
                  className="size-full object-contain"
                  priority
                />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  WebTrak
                </p>
                <p className="truncate text-sm font-semibold text-slate-900 sm:text-[15px]">
                  Workforce Tracker · Integrations API
                </p>
              </div>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="/documentation/api/endpoints.html"
              className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
            >
              Portal API docs →
            </a>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
              External
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
              v1
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-0 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden border-r border-slate-200/80 bg-white/70 lg:block">
          <nav className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto px-4 py-8">
            {INTEGRATIONS_NAV.map((group) => (
              <div key={group.title} className="mb-8 last:mb-0">
                <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {group.title}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => scrollTo(item.id)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                            isActive
                              ? "bg-indigo-50 font-medium text-indigo-700"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          )}
                        >
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <article className="mx-auto max-w-3xl">

            <section id="overview" className="scroll-mt-24">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                External Integrations API
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Overview</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
                The WebTrak Integrations API lets external systems read workforce data — projects,
                allocations, and employees — via API keys. All integration routes are served under{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">{INTEGRATIONS_BASE_PATH}</code>.
              </p>
              <div className="mt-6">
                <CodeBlock title="Base URL">{curlBaseUrl}</CodeBlock>
              </div>
              <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-sm text-indigo-950">
                <p className="font-semibold">Who this is for</p>
                <p className="mt-1 leading-relaxed text-indigo-900/90">
                  External applications, automation pipelines, and third-party systems that need
                  programmatic access to WebTrak workforce data. Authentication is via API keys only —
                  no user session required.
                </p>
              </div>
            </section>

            <section id="getting-started" className="scroll-mt-24 border-t border-slate-200/80 pt-10">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Getting started</h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-slate-600">
                <li>
                  Contact the WebTrak platform team to have an API key issued for your application.
                  Keys have the format <code className="rounded bg-slate-100 px-1">wtak_...</code> and
                  are issued with <code className="rounded bg-slate-100 px-1">ROLE_HR</code> access.
                </li>
                <li>
                  Pass the key as a Bearer token in every request:{" "}
                  <code className="rounded bg-slate-100 px-1">Authorization: Bearer wtak_...</code>
                </li>
                <li>Use the health endpoint to verify connectivity before making data requests.</li>
              </ol>
              <div className="mt-6 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Verify your key</h3>
                <CodeBlock title="bash">{resolveUrl(`curl --location '{{BASE_URL}}/projects' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`)}</CodeBlock>
              </div>
            </section>

            <section id="authentication" className="scroll-mt-24 border-t border-slate-200/80 pt-10">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Authentication</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                All integration endpoints (except{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">/integrations/health</code>)
                require a <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">wtak_</code> API
                key. Session cookies and user JWTs are explicitly rejected — this API is for machine-to-machine use only.
              </p>
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Header</th>
                      <th className="px-4 py-2.5 font-semibold">Value</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600">
                    <tr>
                      <td className="px-4 py-2.5 font-mono text-[13px]">Authorization</td>
                      <td className="px-4 py-2.5 font-mono text-[13px]">Bearer wtak_...</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
                <p className="font-semibold">Key management</p>
                <p className="mt-1 leading-relaxed text-amber-900/90">
                  API keys can be created and revoked by WebTrak admins via the portal settings. Each key
                  is associated with a specific application and can be scoped to specific roles. Rotate
                  keys immediately if compromised.
                </p>
              </div>
            </section>

            <section id="conventions" className="scroll-mt-24 border-t border-slate-200/80 pt-10">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Conventions</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-slate-600">
                <li>All endpoints return JSON with a top-level <code className="rounded bg-slate-100 px-1">message</code> string and a <code className="rounded bg-slate-100 px-1">data</code> object.</li>
                <li>List endpoints return <code className="rounded bg-slate-100 px-1">data.items</code> array plus <code className="rounded bg-slate-100 px-1">data.total</code>, <code className="rounded bg-slate-100 px-1">data.page</code>, and <code className="rounded bg-slate-100 px-1">data.size</code>.</li>
                <li>Send dates as <code className="rounded bg-slate-100 px-1">YYYY-MM-DD</code>. Dates in responses come back as <code className="rounded bg-slate-100 px-1">DD/MM/YYYY</code> (for example <code className="rounded bg-slate-100 px-1">01/12/2026</code>); <code className="rounded bg-slate-100 px-1">updated_at</code> and <code className="rounded bg-slate-100 px-1">created_at</code> are ISO 8601 in UTC.</li>
                <li>Every endpoint is read-only (GET) except Create staffing request (POST).</li>
                <li>
                  Reading is the default. The only endpoint that writes data is <strong>Create staffing request</strong>, and it needs the{" "}
                  <code className="rounded bg-slate-100 px-1">ROLE_INTEGRATION_STAFFING_WRITE</code> permission on your key in addition to{" "}
                  <code className="rounded bg-slate-100 px-1">ROLE_HR</code>. Ask the WebTrak platform team to add it; keys without it get a 403.
                </li>
                <li>
                  Always send an <code className="rounded bg-slate-100 px-1">Idempotency-Key</code> header when creating a staffing request (a UUID you generate once per request and reuse on every retry), so a retry after a timeout never creates a duplicate.
                </li>
                <li>Every list endpoint (projects, project employees, allocations, employees, availability) takes <code className="rounded bg-slate-100 px-1">page</code> (starts at 1, default 1) and <code className="rounded bg-slate-100 px-1">size</code> (1–100, default 100). Keep requesting the next page until you have collected <code className="rounded bg-slate-100 px-1">data.total</code> records, otherwise you will miss data.</li>
                <li>To sync only what changed, pass <code className="rounded bg-slate-100 px-1">updatedSince</code> (ISO 8601, e.g. <code className="rounded bg-slate-100 px-1">2026-12-01T00:00:00Z</code>) to projects, allocations or employees. Every item carries <code className="rounded bg-slate-100 px-1">updated_at</code> in UTC. Use the time you <em>started</em> the previous run as the next cutoff; results include records changed exactly at that time, so de-duplicate by id.</li>
              </ul>
            </section>

            {Object.entries(INTEGRATIONS_ENDPOINTS).map(([id, endpoint]) => (
              <EndpointSection key={id} id={id} endpoint={endpoint} resolveUrl={resolveUrl} />
            ))}

            <section id="errors" className="scroll-mt-24 border-t border-slate-200/80 pt-10">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Errors</h2>
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Status</th>
                      <th className="px-4 py-2.5 font-semibold">Meaning</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600">
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">400</td>
                      <td className="px-4 py-2.5">Not returned by the integration endpoints today; handle it like 422.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">401</td>
                      <td className="px-4 py-2.5">Missing, mistyped, revoked or expired key, or a user session instead of an app key. Do not retry; check the key.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">403</td>
                      <td className="px-4 py-2.5">The key is valid but lacks a role, is used outside the integration API, or is called from an IP address not on its list. Read the message and ask an Admin to change the key.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">404</td>
                      <td className="px-4 py-2.5">Unknown employee, project or staffing request. Check the id and the environment.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">409</td>
                      <td className="px-4 py-2.5">The Idempotency-Key was already used for a different request body.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">422</td>
                      <td className="px-4 py-2.5">A parameter or body field is missing or invalid, or a rule rejected it (e.g. a window over 366 days). The <code className="rounded bg-slate-100 px-1">fields</code> list names each problem.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">429</td>
                      <td className="px-4 py-2.5">The key made more requests this minute than its limit. Wait for Retry-After seconds, then continue.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">500</td>
                      <td className="px-4 py-2.5">Unexpected server error. Retry with back-off; if it persists, report the <code className="rounded bg-slate-100 px-1">Ref</code> id from <code className="rounded bg-slate-100 px-1">detail</code>.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5 font-mono">503</td>
                      <td className="px-4 py-2.5">Server busy. Retry after the number of seconds in the <code className="rounded bg-slate-100 px-1">Retry-After</code> header. See Rate limits and polling.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm text-slate-600">
                Every error is JSON with a plain-language <code className="rounded bg-slate-100 px-1">detail</code>; branch on the status code, not the wording.{" "}
                <a className="font-medium text-indigo-600 underline underline-offset-2" href="/documentation/api/integrations.html#errors">
                  See a real example response for each error, with what to do
                </a>
                .
              </p>
            </section>

            <section id="rate-limits" className="scroll-mt-24 border-t border-slate-200/80 pt-10">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Rate limits and polling</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                WebTrak does <strong>not</strong> currently enforce a per-minute or per-hour request quota on these endpoints, so a client is not
                blocked for the number of calls it makes. Capacity is still shared with everyone using WebTrak, so please poll politely. Write your client to
                handle the responses below now, so it keeps working if a limit is introduced later.
              </p>
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Situation</th>
                      <th className="px-4 py-2.5 font-semibold">Response</th>
                      <th className="px-4 py-2.5 font-semibold">What to do</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600">
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5">Server busy (database connections exhausted)</td>
                      <td className="px-4 py-2.5">
                        <code className="rounded bg-slate-100 px-1">503</code> with header <code className="rounded bg-slate-100 px-1">Retry-After: 1</code> (seconds) and a JSON body <code className="rounded bg-slate-100 px-1">{'{"detail": "..."}'}</code>
                      </td>
                      <td className="px-4 py-2.5">Wait the <code className="rounded bg-slate-100 px-1">Retry-After</code> seconds, then retry the same request.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5">Request limit reached (not enforced today)</td>
                      <td className="px-4 py-2.5">
                        <code className="rounded bg-slate-100 px-1">429</code> with header <code className="rounded bg-slate-100 px-1">Retry-After</code> (seconds)
                      </td>
                      <td className="px-4 py-2.5">Treat exactly like 503: wait, then retry.</td>
                    </tr>
                    <tr className="border-t border-slate-200">
                      <td className="px-4 py-2.5">Upstream unavailable</td>
                      <td className="px-4 py-2.5"><code className="rounded bg-slate-100 px-1">502</code></td>
                      <td className="px-4 py-2.5">Retry later with backoff; do not retry in a tight loop.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <h3 className="mt-6 text-base font-semibold text-slate-900">Recommended sync behaviour</h3>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-slate-600">
                <li>Send one request at a time, not in parallel, and use <code className="rounded bg-slate-100 px-1">size=100</code> to keep the number of calls low.</li>
                <li>Run the regular sync every 15–30 minutes with <code className="rounded bg-slate-100 px-1">updatedSince</code> and fetch every page; run a full download at most once a day.</li>
                <li>Each key may make 120 requests per minute unless an Admin set another limit. Beyond that you get a 429.</li>
                <li>On 429, 502 or 503, wait for <code className="rounded bg-slate-100 px-1">Retry-After</code> when present; otherwise back off 1 s, 2 s, 4 s and so on up to 60 s, with a little random jitter, and give up after about 5 attempts until the next scheduled run.</li>
                <li>Do not retry 400, 401, 403, 404 or 422. They will not succeed until the request or the key is fixed.</li>
              </ul>
            </section>

            <section id="support" className="scroll-mt-24 border-t border-slate-200/80 pt-10 pb-16">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Support</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                For API key requests, access issues, or integration support, contact the WebTrak platform
                team. Include the endpoint path, approximate timestamp, and the application name when
                reporting failures.
              </p>
              <p className="mt-4 text-sm text-slate-500">
                Portal API reference (for browser session auth):{" "}
                <a href="/documentation/api/endpoints.html" className="text-indigo-600 hover:underline">
                  /documentation/api/endpoints.html
                </a>
              </p>
            </section>

          </article>
        </main>
      </div>
    </div>
  );
}
