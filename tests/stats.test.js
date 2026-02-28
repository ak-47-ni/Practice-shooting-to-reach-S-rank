import test from "node:test";
import assert from "node:assert/strict";
import { calculateHitRate } from "../src/utils/stats.js";

test("calculateHitRate returns 0 when clicks is 0", () => {
  assert.equal(calculateHitRate(0, 0), 0);
  assert.equal(calculateHitRate(-1, 10), 0);
});

test("calculateHitRate returns percentage with cap", () => {
  assert.equal(calculateHitRate(10, 3), 30);
  assert.equal(calculateHitRate(4, 6), 100);
});
