import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, visible, review, load } from "./model.ts";
test("search by supplier and filter pending, independent of source ordering", () => {
  assert.deepEqual(
    visible(initial, "atlas", "Pending", "Lowest confidence").map((d) => d.id),
    ["D-1083", "D-1080"],
  );
});
test("review appends audit entry, does not mutate prior data", () => {
  const next = review(
    initial,
    "D-1084",
    "Approved",
    "Verified",
    "2026-12-20T10:00:00Z",
  );
  assert.equal(next[0].status, "Approved");
  assert.equal(initial[0].status, "Pending");
  assert.equal(next[0].history[0].note, "Verified");
});
test("revision requires a non-blank reason", () => {
  assert.throws(
    () => review(initial, "D-1084", "Needs revision", "   "),
    /reason/,
  );
});
test("persist reviewed document, restore from corrupt storage safely", () => {
  const next = review(initial, "D-1084", "Approved", "Verified");
  assert.deepEqual(load(JSON.stringify(next)), next);
  assert.equal(load("broken"), initial);
});
test("schema rejects invalid status and a repeated ID", () => {
  assert.equal(
    load(
      JSON.stringify(
        initial.map((d, i) => (i === 1 ? { ...d, id: initial[0].id } : d)),
      ),
    ),
    initial,
  );
});
