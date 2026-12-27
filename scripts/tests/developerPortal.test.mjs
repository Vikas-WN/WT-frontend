import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { DOCS, DOCS_ROOT, API_DOCUMENTATION, WEBTRAK_DOCUMENTATION } from "../../src/constants/developerPortal/documentation.ts";
import { DEVELOPER_ENDPOINTS } from "../../src/constants/developerPortal/endpoints.ts";
import { FIRST_REQUEST_SAMPLES } from "../../src/constants/developerPortal/firstRequest.ts";
import { SET_VARIABLES_SAMPLE } from "../../src/constants/developerPortal/guides.ts";
import { PORTAL_PAGES, PORTAL_PATHS } from "../../src/constants/developerPortal/routes.ts";
import { buildCodeSamples } from "../../src/utils/developerPortal/codeSamples.ts";
import { endpointStatuses, legacySectionPath } from "../../src/utils/developerPortal/endpoints.ts";
import { readHealth } from "../../src/utils/developerPortal/health.ts";
import { inlineSegments } from "../../src/utils/developerPortal/inlineText.ts";
import { SEARCH_INDEX, filterEndpoints, searchPortal } from "../../src/utils/developerPortal/search.ts";

const ROOT = new URL("../../", import.meta.url);
const file = (path) => new URL(path, ROOT);
const read = (path) => readFileSync(file(path), "utf8");
const titles = (query) => searchPortal(query).map((entry) => entry.title);

/* Search */

test("an empty search finds nothing", () => {
  for (const query of ["", "   "]) assert.deepEqual(searchPortal(query), []);
});

test("search finds pages, endpoints, errors and documentation", () => {
  assert.equal(titles("availability")[0], "Availability");
  assert.equal(titles("429")[0], "429 Too many requests");
  assert.equal(titles("security")[0], "Security");
  assert.ok(titles("pull requests").includes("Pull requests"));
  assert.ok(titles("minAvailablePercent").includes("Availability"), "by the name of a parameter");
  assert.ok(titles("leaked").includes("A key leaked, or might have"));
  assert.ok(titles("dd/mm/yyyy").includes("Errors and limits"));
});

test("every word must fit, in any order and any case", () => {
  assert.deepEqual(titles("STAFFING create"), titles("create staffing"));
  assert.equal(titles("create staffing")[0], "Create staffing request");
  assert.deepEqual(titles("projects zebra"), []);
});

test("search shows at most eight results, and every entry has its own id", () => {
  assert.equal(searchPortal("e").length, 8);
  assert.equal(new Set(SEARCH_INDEX.map((entry) => entry.id)).size, SEARCH_INDEX.length);
});

test("the endpoint filter looks at names, methods, paths and parameters", () => {
  assert.equal(filterEndpoints("").length, DEVELOPER_ENDPOINTS.length);
  assert.deepEqual(filterEndpoints("post").map((one) => one.id), ["create-staffing-request"]);
  assert.deepEqual(filterEndpoints("time-logs").map((one) => one.id), ["employee-time-logs"]);
  assert.deepEqual(filterEndpoints("nothing-like-this"), []);
});

/* Links */

test("every documentation link points to a file and a heading that exist", () => {
  const links = [
    ...Object.values(DOCS),
    ...[...API_DOCUMENTATION, ...WEBTRAK_DOCUMENTATION.flatMap((group) => group.links)].map((link) => link.href),
    ...DEVELOPER_ENDPOINTS.map((endpoint) => `${DOCS.integrations}#${endpoint.docsAnchor}`),
  ];
  for (const link of links) {
    assert.ok(link.startsWith(`${DOCS_ROOT}/`), link);
    const [page, anchor] = link.split("#");
    assert.ok(existsSync(file(`public${page}`)), `${page} is missing`);
    if (anchor) assert.ok(read(`public${page}`).includes(`id="${anchor}"`), `${link}: no such heading`);
  }
});

test("the documentation pages have a source in the backend repository", { skip: !existsSync(file("../webtrak1.0/docs")) }, () => {
  for (const { href } of [...API_DOCUMENTATION, ...WEBTRAK_DOCUMENTATION.flatMap((group) => group.links)]) {
    const source = href.split("#")[0].replace(DOCS_ROOT, "../webtrak1.0/docs").replace(/\.html$/, ".md");
    assert.ok(existsSync(file(source)), `${source} is missing`);
  }
});

test("every page of the portal, and every link to one, has a route", () => {
  const routes = new Set(Object.values(PORTAL_PATHS));
  for (const { href } of Object.values(PORTAL_PAGES)) assert.ok(existsSync(file(`src/app/(protected)${href}/page.tsx`)), href);
  for (const { href, kind } of SEARCH_INDEX) {
    if (kind === "page" || kind === "error") assert.ok(routes.has(href.split("#")[0]), href);
  }
});

test("links to sections of the old integrations page still arrive", () => {
  assert.equal(legacySectionPath("#projects"), "/developers/reference/projects");
  assert.equal(legacySectionPath("#rate-limits"), "/developers/errors#rate-limits");
  for (const hash of ["", "#nothing", "#constructor"]) assert.equal(legacySectionPath(hash), null);
});

/* Endpoints */

test("the reference has the same integration endpoints as the generated documentation", () => {
  const html = read("public/documentation/api/endpoints.html");
  const rows = [...html.matchAll(/<tr>\s*<td><code>(\w+)<\/code><\/td>\s*<td><code>(\/api\/v1\/integrations\/[^<]+)<\/code><\/td>([\s\S]*?)<\/tr>/g)];
  // The same prefix also has a few endpoints for signed-in people, which a key can't use.
  const documented = rows.filter(([, , , rest]) => /Integration API key|M2M clients/.test(rest)).map(([, method, path]) => `${method} ${path}`);
  assert.ok(documented.length >= 12, `only ${documented.length} endpoints found: did the page change?`);
  assert.deepEqual(DEVELOPER_ENDPOINTS.map((one) => `${one.method} ${one.path}`).sort(), documented.sort());
});

test("every parameter in a path is explained and filled in for the example", () => {
  for (const { id, path, pathParams = [], example } of DEVELOPER_ENDPOINTS) {
    assert.deepEqual([...path.matchAll(/\{(\w+)\}/g)].map((match) => match[1]), pathParams.map((param) => param.name), id);
    assert.ok(!/[{}]/.test(example.path), id);
  }
});

test("answers are complete, in order and without repeats", () => {
  for (const endpoint of DEVELOPER_ENDPOINTS) {
    const statuses = endpointStatuses(endpoint).map((one) => one.status);
    assert.ok(statuses[0].startsWith("2"), endpoint.id);
    assert.deepEqual(statuses, [...new Set(statuses)].sort());
    assert.equal(statuses.includes("401"), endpoint.access !== "none", endpoint.id);
  }
});

/* Examples */

test("examples read the address and the key from the environment, never a literal key", () => {
  const all = [FIRST_REQUEST_SAMPLES, ...DEVELOPER_ENDPOINTS.map(buildCodeSamples)].flatMap((samples) => Object.values(samples));
  for (const sample of all) {
    assert.match(sample, /WEBTRAK_BASE_URL/);
    assert.doesNotMatch(sample, /https?:\/\//);
  }
  for (const text of [...all, SET_VARIABLES_SAMPLE, JSON.stringify(DEVELOPER_ENDPOINTS)]) {
    assert.doesNotMatch(text, /wt(ak|int)_\w/);
    assert.doesNotMatch(text, /your[_-]?(api[_-]?)?key/i);
  }
});

test("a request that writes has a method, a body and an id for retries in every language", () => {
  const samples = buildCodeSamples(DEVELOPER_ENDPOINTS.find((one) => one.id === "create-staffing-request"));
  for (const sample of Object.values(samples)) {
    assert.match(sample, /Idempotency-Key/);
    assert.match(sample, /"allocated_percent": 50/);
  }
  assert.match(samples.python, /method="POST"/);
  assert.match(samples.javascript, /method: "POST"/);
});

test("a quote in the body can't end the curl argument", () => {
  const { curl } = buildCodeSamples({ method: "POST", access: "write", example: { path: "/x", body: { notes: "it's" } } });
  assert.ok(curl.includes(`it'\\''s`));
});

/* Text and status */

test("inline marks become code and strong text", () => {
  assert.deepEqual(inlineSegments("Send `page` **now**."), [
    { kind: "text", text: "Send " },
    { kind: "code", text: "page" },
    { kind: "text", text: " " },
    { kind: "strong", text: "now" },
    { kind: "text", text: "." },
  ]);
});

test("the health answer is only trusted when it comes from this website", () => {
  const ours = { service: "webtrak-frontend" };
  assert.deepEqual(readHealth(200, { ...ours, backend: "ready" }), { web: "working", api: "working" });
  assert.deepEqual(readHealth(503, { ...ours, backend: "unreachable" }), { web: "working", api: "down" });
  assert.deepEqual(readHealth(200, ours), { web: "working", api: "unknown" });
  assert.deepEqual(readHealth(404, { detail: "Not Found" }), { web: "working", api: "unknown" });
  assert.deepEqual(readHealth(502, null), { web: "unknown", api: "unknown" });
});
