// Run: pnpm test:unit. The headers of config/securityHeaders.ts: what a page may load, and what it never may.
import test from "node:test";
import assert from "node:assert/strict";
import { securityHeaders } from "../../config/securityHeaders.ts";

const production = securityHeaders({ development: false, apiBaseUrl: "http://localhost:8080" });
const header = (rules, source, key) => rules.find((rule) => rule.source === source).headers.find((one) => one.key === key).value;
const csp = (rules, source) => Object.fromEntries(
  header(rules, source, "Content-Security-Policy").split("; ").map((part) => [part.split(" ")[0], part.split(" ").slice(1)]),
);
const PAGES = "/((?!api/).*)";

test("scripts come only from WebTrak itself, and never through eval", () => {
  assert.deepEqual(csp(production, PAGES)["script-src"], ["'self'", "'unsafe-inline'"]);
  assert.deepEqual(csp(production, PAGES)["object-src"], ["'none'"]);
});

test("in production the browser talks to WebTrak's own address only", () => {
  assert.deepEqual(csp(production, PAGES)["connect-src"], ["'self'"]);
});

test("other sites can't put WebTrak into a frame or take over its forms", () => {
  assert.deepEqual(csp(production, PAGES)["frame-ancestors"], ["'self'"]);
  assert.deepEqual(csp(production, PAGES)["form-action"], ["'self'"]);
  assert.equal(header(production, "/:path*", "X-Frame-Options"), "SAMEORIGIN");
});

test("development can reload code and reach a local API", () => {
  const local = csp(securityHeaders({ development: true, apiBaseUrl: "http://localhost:8080/api" }), PAGES);
  assert.ok(local["script-src"].includes("'unsafe-eval'"));
  assert.deepEqual(local["connect-src"], ["'self'", "ws:", "http://localhost:8080"]);
  assert.deepEqual(csp(securityHeaders({ development: true, apiBaseUrl: "not a url" }), PAGES)["connect-src"], ["'self'", "ws:"]);
});

test("only the documentation may load fonts and diagrams from elsewhere, and its rule comes last", () => {
  assert.deepEqual(csp(production, "/documentation/:path*")["script-src"], ["'self'", "'unsafe-inline'", "https://unpkg.com"]);
  assert.ok(!header(production, PAGES, "Content-Security-Policy").includes("unpkg"));
  assert.equal(production.at(-1).source, "/documentation/:path*");
});
