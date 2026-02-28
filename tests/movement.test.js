import test from "node:test";
import assert from "node:assert/strict";
import { clampPitch, getMoveIntent } from "../src/utils/movement.js";

test("clampPitch limits camera pitch range", () => {
  const limit = Math.PI / 2 - 0.01;
  assert.equal(clampPitch(0), 0);
  assert.equal(clampPitch(Math.PI), limit);
  assert.equal(clampPitch(-Math.PI), -limit);
});

test("getMoveIntent maps WASD keys to movement axes", () => {
  const keys = new Set(["KeyW", "KeyD"]);
  assert.deepEqual(getMoveIntent(keys), { forward: 1, right: 1, vertical: 0 });
});

test("getMoveIntent handles opposite direction keys", () => {
  const keys = new Set(["KeyW", "KeyS", "KeyA", "KeyD"]);
  assert.deepEqual(getMoveIntent(keys), { forward: 0, right: 0, vertical: 0 });
});

test("getMoveIntent supports vertical up/down movement keys", () => {
  const upKeys = new Set(["Space"]);
  assert.deepEqual(getMoveIntent(upKeys), { forward: 0, right: 0, vertical: 1 });

  const downKeys = new Set(["ControlLeft"]);
  assert.deepEqual(getMoveIntent(downKeys), { forward: 0, right: 0, vertical: -1 });

  const cancelKeys = new Set(["KeyQ", "KeyE"]);
  assert.deepEqual(getMoveIntent(cancelKeys), { forward: 0, right: 0, vertical: 0 });
});
