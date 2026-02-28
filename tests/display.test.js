import test from "node:test";
import assert from "node:assert/strict";
import { clampDevicePixelRatio } from "../src/utils/display.js";

test("clampDevicePixelRatio returns 1 for invalid values", () => {
  assert.equal(clampDevicePixelRatio(0), 1);
  assert.equal(clampDevicePixelRatio(-2), 1);
  assert.equal(clampDevicePixelRatio(Number.NaN), 1);
});

test("clampDevicePixelRatio clamps to max", () => {
  assert.equal(clampDevicePixelRatio(1.5), 1.5);
  assert.equal(clampDevicePixelRatio(3, 2), 2);
  assert.equal(clampDevicePixelRatio(5, 1.25), 1.25);
});
