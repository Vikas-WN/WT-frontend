import assert from "node:assert/strict";
import test from "node:test";
import { PROJECT_STATE_LABEL } from "../../src/constants/projectRecord.ts";
import { toProjectCard } from "../../src/utils/projectCards.ts";

test("a project without opportunities can display its type and inactive status", () => {
  const card = toProjectCard({ project_type: "INTERNAL", is_active: false }, { INTERNAL: "Internal" });
  assert.equal(card.client, "");
  assert.equal(card.type, "Internal");
  assert.deepEqual(card.opportunities, []);
  assert.equal(PROJECT_STATE_LABEL[card.state], "Inactive");
});

test("project cards display opportunity names, falling back to their IDs", () => {
  const card = toProjectCard({
    clientName: "Example",
    opportunities: [{ opp_name: "Design" }, { oppName: "Support" }, { opp_id: 12 }, { oppId: 13 }],
  }, {});
  assert.equal(card.client, "Example");
  assert.deepEqual(card.opportunities, ["Design", "Support", "12", "13"]);
});
