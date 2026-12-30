import test from "node:test";
import assert from "node:assert/strict";
import { seed, stats, update, find, followups, day } from "./model.mjs";
test("winning a proposal updates totals and clears its follow-up", () => {
  const ds = seed();
  assert.deepEqual(stats(ds), {
    open: 512000,
    count: 8,
    won: 122000,
    wins: 2,
    rate: 67,
    due: 3,
  });
  const i = ds.findIndex((d) => d.company === "Layer Studio");
  ds[i] = update(ds[i], { stage: 3 });
  assert.deepEqual(stats(ds), {
    open: 437000,
    count: 7,
    won: 197000,
    wins: 3,
    rate: 75,
    due: 2,
  });
  assert.equal(ds[i].log[0].text, "Proposal → Won");
  assert(!followups(ds).includes(ds[i]));
});
test("search by contact and company; validate input", () => {
  assert.equal(find(seed(), " MAYA ")[0].company, "Layer Studio");
  assert.equal(find(seed(), "studio").length, 2);
  for (const value of [-1, 10.5, NaN, 1e10])
    assert.throws(() => update(seed()[0], { value }));
  assert.throws(() => update(seed()[0], { stage: 6 }));
  assert.equal(stats([]).rate, null);
});
test("local dates roll into the next year", () =>
  assert.equal(day(1, new Date(2026, 11, 31)), "2027-01-01"));
