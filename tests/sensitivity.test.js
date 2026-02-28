import test from "node:test";
import assert from "node:assert/strict";
import { clampCameraSpeedSetting, computeDpiAdjustedLookSpeed, estimateMouseDpi } from "../src/utils/sensitivity.js";

test("estimateMouseDpi uses devicePixelRatio with base 96", () => {
  assert.equal(estimateMouseDpi(1), 96);
  assert.equal(estimateMouseDpi(2), 192);
  assert.equal(estimateMouseDpi(Number.NaN), 96);
});

test("clampCameraSpeedSetting enforces range and default", () => {
  assert.equal(clampCameraSpeedSetting(Number.NaN), 1);
  assert.equal(clampCameraSpeedSetting(0.01), 0.2);
  assert.equal(clampCameraSpeedSetting(1.5), 1.5);
  assert.equal(clampCameraSpeedSetting(10), 3);
});

test("computeDpiAdjustedLookSpeed applies setting and DPI compensation", () => {
  const base = 0.002;
  assert.equal(computeDpiAdjustedLookSpeed(base, 1, 1), 0.002);
  assert.equal(computeDpiAdjustedLookSpeed(base, 2, 2), 0.002);
  assert.equal(computeDpiAdjustedLookSpeed(base, 2, 1), 0.004);
});
