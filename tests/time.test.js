import test from "node:test";
import assert from "node:assert/strict";
import { clampDeltaSeconds } from "../src/utils/time.js";

test("clampDeltaSeconds returns 0 for invalid input", () => {
  assert.equal(clampDeltaSeconds(Number.NaN), 0);
  assert.equal(clampDeltaSeconds(-1), 0);
});

test("clampDeltaSeconds clamps huge delta after tab switch", () => {
  assert.equal(clampDeltaSeconds(0.01), 0.01);
  assert.equal(clampDeltaSeconds(1.5), 1 / 30);
  assert.equal(clampDeltaSeconds(0.2, 0.05), 0.05);
});
