import test from "node:test";
import assert from "node:assert/strict";
import { intersectsAABB, moveAndCollideAABB } from "../src/utils/collision.js";

test("intersectsAABB detects overlap and separation", () => {
  const a = { min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } };
  const b = { min: { x: 0.5, y: 0.5, z: 0.5 }, max: { x: 1.5, y: 1.5, z: 1.5 } };
  const c = { min: { x: 2, y: 2, z: 2 }, max: { x: 3, y: 3, z: 3 } };

  assert.equal(intersectsAABB(a, b), true);
  assert.equal(intersectsAABB(a, c), false);
});

test("moveAndCollideAABB resolves downward collision with floor and sets grounded", () => {
  const floor = { min: { x: -10, y: -0.2, z: -10 }, max: { x: 10, y: 0, z: 10 } };

  const result = moveAndCollideAABB(
    { x: 0, y: 1, z: 0 },
    { x: 0.3, y: 0.5, z: 0.3 },
    { x: 0, y: -1.2, z: 0 },
    [floor]
  );

  assert.equal(result.collisions.y, true);
  assert.equal(result.grounded, true);
  assert.ok(result.position.y > 0.49 && result.position.y < 0.51);
});

test("moveAndCollideAABB resolves side collision against cube", () => {
  const cube = { min: { x: 1, y: 0, z: -0.5 }, max: { x: 2, y: 1, z: 0.5 } };

  const result = moveAndCollideAABB(
    { x: 0, y: 0.5, z: 0 },
    { x: 0.5, y: 0.5, z: 0.5 },
    { x: 1.2, y: 0, z: 0 },
    [cube]
  );

  assert.equal(result.collisions.x, true);
  assert.ok(result.position.x < 0.501);
});
