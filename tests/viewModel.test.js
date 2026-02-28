import test from "node:test";
import assert from "node:assert/strict";
import { getWeaponHoldTransform } from "../src/utils/viewModel.js";

test("getWeaponHoldTransform returns stable right-hand FPS transform", () => {
  const t = getWeaponHoldTransform();

  assert.deepEqual(t.position, { x: 0.32, y: -0.26, z: -0.58 });
  assert.deepEqual(t.rotation, { x: -0.1, y: -0.2, z: 0.02 });
  assert.equal(t.scale, 0.78);
});
