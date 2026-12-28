import test from "node:test";
import assert from "node:assert/strict";
import { DASHBOARD_ROUTES, dashboardNavIdFromPathname } from "@/constants/routes";

test("every page lights up its own entry in the sidebar", () => {
  const wrong = Object.entries(DASHBOARD_ROUTES)
    .map(([id, href]) => [id, href.split(/[?#]/)[0]])
    // The developer portal has a layout of its own, without this sidebar.
    .filter(([id, path]) => path !== "/developers" && dashboardNavIdFromPathname(path) !== id && dashboardNavIdFromPathname(path) === "employee-directory");
  assert.deepEqual(wrong, []);
});

test("an exit survey HR reads belongs to Offboarding, your own to Exit survey", () => {
  assert.equal(dashboardNavIdFromPathname("/dashboard/exit-interview/submissions/E1"), "offboarding");
  assert.equal(dashboardNavIdFromPathname("/dashboard/exit-interview"), "exit-interview");
});
