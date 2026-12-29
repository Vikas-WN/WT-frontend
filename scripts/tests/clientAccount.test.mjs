import test from "node:test";
import assert from "node:assert/strict";

import { DASHBOARD_ROUTES, defaultDashboardPathForRoles } from "@/constants/routes";
import { CLIENT_CHAPTERS } from "@/content/guide/clientChapters";
import { filterChaptersForHandbook, filterChaptersForRoles, GUIDE_CHAPTERS, resolvePrimaryHandbook } from "@/content/guide/guideContent";
import { clientMayOpen, isClientAccount } from "@/utils/clientAccount";
import { allocationOf, findClientPeople } from "@/utils/clientPeople";
import { formatRoleLabel } from "@/utils/roles";
import { sprintOfBoard } from "@/utils/spaces";

test("someone from a client opens their spaces, their settings and the help, and nothing else", () => {
  for (const path of ["/dashboard/spaces", "/dashboard/spaces/ORBIT", "/dashboard/settings", "/guide"]) assert.ok(clientMayOpen(path), path);
  for (const path of ["/dashboard", "/dashboard/spacesuits", "/dashboard/settings-admin", "/guides", "/developers", ""]) assert.ok(!clientMayOpen(path), path);
  const open = Object.values(DASHBOARD_ROUTES).map((href) => href.split(/[?#]/)[0]).filter(clientMayOpen);
  assert.deepEqual([...new Set(open)].sort(), ["/dashboard/settings", "/dashboard/spaces", "/guide"]);
});

test("a client starts in their spaces, and is called Client", () => {
  const roles = ["ROLE_EXTERNAL"];
  assert.ok(isClientAccount(roles) && !isClientAccount(["ROLE_EMPLOYEE"]) && !isClientAccount(undefined));
  assert.equal(defaultDashboardPathForRoles(roles), "/dashboard/spaces");
  assert.equal(defaultDashboardPathForRoles(["ROLE_HR"]), DASHBOARD_ROUTES.home);
  assert.equal(formatRoleLabel("ROLE_EXTERNAL"), "Client");
});

test("the help for clients is only theirs, and has nothing of the staff handbook", () => {
  const nobody = { hasHrAccess: false, hasManagerAccess: false };
  const theirs = filterChaptersForHandbook(filterChaptersForRoles(GUIDE_CHAPTERS, { ...nobody, isClient: true }), resolvePrimaryHandbook({ ...nobody, isClient: true }));
  assert.deepEqual(theirs, CLIENT_CHAPTERS);
  assert.ok(theirs.every((chapter) => !chapter.relatedHref || clientMayOpen(chapter.relatedHref)));
  for (const kind of ["employee", "hr", "manager"]) assert.ok(filterChaptersForHandbook(GUIDE_CHAPTERS, kind).every((chapter) => chapter.audience !== "client"));
});

test("an allocation needs a project and a first day, and can't end before it starts", () => {
  const typed = { project: "7", start: "01/02/2027", end: "" };
  assert.deepEqual(allocationOf(typed), { project_id: 7, start_date: "01/02/2027", end_date: null });
  assert.equal(allocationOf({ ...typed, end: "01/02/2027" })?.end_date, "01/02/2027");
  for (const wrong of [{ project: "" }, { start: "" }, { start: "31/02/2027" }, { end: "31/01/2027" }, { end: "soon" }]) assert.equal(allocationOf({ ...typed, ...wrong }), null);
});

test("people of clients are found by name, email or company", () => {
  const people = [{ name: "Ana Example", email: "ana@a.example", client_name: "Acme" }, { name: "Ben Example", email: "ben@b.example", client_name: "North" }];
  assert.deepEqual(findClientPeople(people, " NORTH ").map((one) => one.name), ["Ben Example"]);
  assert.equal(findClientPeople(people, "").length, 2);
});

test("a ticket of a client never goes into a sprint by itself", () => {
  const board = { filter: { sprint: "active", sprints: [] } };
  const sprints = [{ id: 3, state: "ACTIVE" }];
  assert.equal(sprintOfBoard({ sprints }, board), 3);
  assert.equal(sprintOfBoard({ sprints, as_client: true }, board), null);
});
