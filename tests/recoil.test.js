import test from "node:test";
import assert from "node:assert/strict";
import { getRecoilFrame } from "../src/utils/recoil.js";

test("getRecoilFrame starts with zero offsets", () => {
  const frame = getRecoilFrame(0);

  assert.equal(frame.done, false);
  assert.deepEqual(frame.position, { x: 0, y: 0, z: 0 });
  assert.deepEqual(frame.rotation, { x: 0, y: 0, z: 0 });
});

test("getRecoilFrame reaches kick peak around 25% of fixed 0.5s window", () => {
  const frame = getRecoilFrame(0.125);

  assert.equal(frame.done, false);
  assert.ok(frame.position.z > 0.055 && frame.position.z < 0.065);
  assert.ok(frame.rotation.x > 0.13 && frame.rotation.x < 0.15);
});

test("getRecoilFrame settles at end of fixed 0.5s duration", () => {
  const frame = getRecoilFrame(0.5);

  assert.equal(frame.done, true);
  assert.deepEqual(frame.position, { x: 0, y: 0, z: 0 });
  assert.deepEqual(frame.rotation, { x: 0, y: 0, z: 0 });
});
