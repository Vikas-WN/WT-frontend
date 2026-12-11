import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSafeApiPath, isSafeApiPathSegment } from "../../src/lib/apiPathSegments.ts";

test("ordinary API paths pass through, each segment encoded", () => {
  assert.equal(buildSafeApiPath(["pulse", "submissions", "42"]), "pulse/submissions/42");
  assert.equal(buildSafeApiPath(["employees", "a@b.com"]), "employees/a%40b.com");
  assert.equal(buildSafeApiPath(["files", "my report.pdf"]), "files/my%20report.pdf");
});
test("blank segments from a double slash are dropped, an empty path is refused", () => {
  assert.equal(buildSafeApiPath(["pulse", "", " ", "months"]), "pulse/months");
  assert.equal(buildSafeApiPath([]), null);
  assert.equal(buildSafeApiPath(["", "  "]), null);
});
test("decoded dot segments can't climb out of /api/v1", () => {
  // /api/v1/%2e%2e/metrics reaches the route as ["..", "metrics"].
  assert.equal(buildSafeApiPath(["..", "metrics"]), null);
  assert.equal(buildSafeApiPath(["pulse", ".", "x"]), null);
  assert.equal(buildSafeApiPath([" .. ", "metrics"]), null);
});
test("segments that would reshape the URL are refused", () => {
  for (const bad of ["a/b", "..\\metrics", "x?admin=1", "x#frag", "a\u0000b", "a\nb"]) {
    assert.equal(isSafeApiPathSegment(bad), false, JSON.stringify(bad));
    assert.equal(buildSafeApiPath(["pulse", bad]), null, JSON.stringify(bad));
  }
  assert.equal(isSafeApiPathSegment("..."), true); // not a dot segment, and encoded on the way out
});
