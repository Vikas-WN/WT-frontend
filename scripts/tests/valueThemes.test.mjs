import assert from "node:assert/strict";
import { test } from "node:test";

import { groupValuesIntoThemes, isThemeExplained, themeAnswer } from "../../src/utils/valueThemes.ts";

const values = [
  { id: 1, title: "Owns tasks", evaluation_criteria: "Extreme Ownership" },
  { id: 2, title: "Flags risks", evaluation_criteria: "Extreme Ownership" },
  { id: 6, title: "Communicates status", evaluation_criteria: " Radical Honesty " },
  { id: 9, title: "No theme", evaluation_criteria: null },
];
const long = "x".repeat(50);

test("values are grouped into themes in first-appearance order, the first value standing for the theme", () => {
  const themes = groupValuesIntoThemes(values);
  assert.deepEqual(themes.map((t) => [t.title, t.id, t.values.length]), [["Extreme Ownership", 1, 2], ["Radical Honesty", 6, 1], ["Other", 9, 1]]);
});

test("a theme is explained only when every value in it has a rating and a 50-character reason", () => {
  const [ownership] = groupValuesIntoThemes(values);
  const both = [{ value_id: 1, rating: 4, comment: long }, { value_id: 2, rating: 4, comment: long }];
  assert.equal(isThemeExplained(ownership, both), true);
  assert.equal(isThemeExplained(ownership, both.slice(0, 1)), false, "second value missing");
  assert.equal(isThemeExplained(ownership, [both[0], { value_id: 2, rating: 4, comment: "short" }]), false);
  assert.equal(isThemeExplained(ownership, [both[0], { value_id: 2, rating: 0, comment: long }]), false);
});

test("the box shows the first unexplained value's answer, so a half-answered theme reads as unfinished", () => {
  const [ownership] = groupValuesIntoThemes(values);
  assert.deepEqual(themeAnswer(ownership, []), { rating: null, comment: "" });
  const complete = [{ value_id: 1, rating: 5, comment: long }, { value_id: 2, rating: 5, comment: long }];
  assert.deepEqual(themeAnswer(ownership, complete), { rating: 5, comment: long });
  // Only the first value was ever answered: the box shows the second (empty) one, not a misleading "done".
  assert.deepEqual(themeAnswer(ownership, complete.slice(0, 1)), { rating: null, comment: "" });
});

test("a theme rated Meets Expectations is explained without a reason; every other level needs one", () => {
  const [ownership] = groupValuesIntoThemes(values);
  const both = (rating) => [{ value_id: 1, rating, comment: "" }, { value_id: 2, rating, comment: "" }];
  assert.deepEqual([1, 2, 3, 5].map((r) => isThemeExplained(ownership, both(r))), [false, false, true, false]);
});
