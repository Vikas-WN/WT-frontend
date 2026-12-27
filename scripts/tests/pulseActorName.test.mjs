// Run: pnpm test:unit
import test from "node:test";
import assert from "node:assert/strict";

import { actorName } from "../../src/utils/pulse/actorName.ts";

test("the person's name wins; the email only when nobody matches", () => {
  assert.equal(actorName("Likhith R | Webknot", "likhith.r@x.in"), "Likhith R");
  assert.equal(actorName(null, "gone@x.in"), "gone@x.in");
  assert.equal(actorName(" ", null, "HR"), "HR");
});
