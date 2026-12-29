import assert from "node:assert/strict";
import { test } from "node:test";

import { gather } from "../../src/utils/gather.ts";
import { nameWithYou, personColor, personInitials, personKey } from "../../src/utils/person.ts";

test("initials are the first letter of the first and of the last name", () => {
  const cases = { "Asha Devi Rao": "AR", "asha rao": "AR", Asha: "A", "Asha Rao | Webknot": "AR", "  ": "?", "| Webknot": "|W", "Élan Noor": "ÉN" };
  for (const [name, initials] of Object.entries(cases)) assert.equal(personInitials(name), initials, name);
  assert.equal(personInitials(null), "?");
});

test("a person has one colour, however the name is written", () => {
  assert.equal(personColor("Asha Rao"), personColor(" asha rao | Webknot "));
  assert.ok(new Set(["Asha", "Ben", "Chitra", "Dev", "Esha"].map(personColor)).size > 1);
});

test("only my own name says that it is me", () => {
  assert.equal(nameWithYou("Asha Rao", true), "Asha Rao (You)");
  assert.equal(nameWithYou("Asha Rao", false), "Asha Rao");
});

test("the key is the email, the employee ID or the number, in that order", () => {
  assert.equal(personKey({ email: " Asha@Example.com ", empId: "WK1", userId: 7 }), "asha@example.com");
  assert.equal(personKey({ email: "", empId: "WK1", userId: 7 }), "wk1");
  assert.equal(personKey({ userId: "7" }), "#7");
  for (const nothing of [{}, { userId: 0 }, { userId: "x" }, { email: null, empId: null }]) assert.equal(personKey(nothing), "");
});

test("questions asked together go out together, in parts, and each once", async () => {
  const calls = [];
  const ask = gather(async (keys) => (calls.push(keys), new Map(keys.filter((key) => key !== "x").map((key) => [key, key.toUpperCase()]))), { wait: 1, most: 2 });
  assert.deepEqual(await Promise.all(["a", "b", "a", "x"].map(ask)), ["A", "B", "A", null]);
  assert.deepEqual(calls, [["a", "b"], ["x"]]);
});

test("when a part fails, only those who asked for it hear about it", async () => {
  const ask = gather(async (keys) => { if (keys.includes("bad")) throw new Error("down"); return new Map([["ok", 1]]); }, { wait: 1, most: 1 });
  const [ok, bad] = await Promise.allSettled([ask("ok"), ask("bad")]);
  assert.equal(ok.value, 1);
  assert.equal(bad.reason.message, "down");
});
