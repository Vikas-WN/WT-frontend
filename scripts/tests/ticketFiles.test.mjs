import test from "node:test";
import assert from "node:assert/strict";
import { axisSteps, chartNumber, labelEvery } from "@/utils/chartScale";
import { sortFiles } from "@/utils/ticketFiles";

const MB = 1024 * 1024;
const file = (name, size = 10) => ({ name, size });

test("wrong files are named with the reason, the good ones still go", () => {
  const { good, problems, tooMany } = sortFiles([file("a.PNG"), file("run.exe"), file("empty.pdf", 0), file("big.pdf", 11 * MB), file("film.mp4", 20 * MB), file("noending")], 20);
  assert.deepEqual(good.map((one) => one.name), ["a.PNG", "film.mp4"]);
  assert.deepEqual(problems.map((one) => [one.name, one.why]), [["run.exe", "type"], ["empty.pdf", "empty"], ["big.pdf", "size"], ["noending", "type"]]);
  assert.equal(tooMany, false);
});

test("a ticket takes no more files than it has room for", () => {
  const { good, tooMany } = sortFiles([file("a.png"), file("b.png")], 1);
  assert.equal(good.length, 1);
  assert.equal(tooMany, true);
});

test("a chart's axis has few, even, whole steps", () => {
  assert.deepEqual(axisSteps(0), [0, 1]);
  assert.deepEqual(axisSteps(6), [0, 2, 4, 6]);
  assert.deepEqual(axisSteps(13), [0, 5, 10, 15]);
  for (const most of [1, 3, 17, 99, 450, 10_000]) {
    const steps = axisSteps(most);
    assert.ok(steps.at(-1) >= most && steps.length <= 6 && steps.every(Number.isInteger), `${most}: ${steps}`);
  }
  assert.equal(labelEvery(14, 900, 40), 1);
  assert.equal(labelEvery(14, 280, 40), 2);
  assert.equal(chartNumber(3.04), "3");
  assert.equal(chartNumber(3.5), "3.5");
});
