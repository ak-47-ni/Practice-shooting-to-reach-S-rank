import test from "node:test";
import assert from "node:assert/strict";
import {
  clampCircleCount,
  clampCircleRadius,
  createNearbyCirclePlacement,
  createUniformCirclePlacements
} from "../src/utils/circleField.js";

test("createUniformCirclePlacements generates circles on fixed z>0 plane with same radius", () => {
  const placements = createUniformCirclePlacements({
    count: 3,
    centerX: 2,
    centerY: 1,
    planeZ: -4,
    regionWidth: 10,
    regionHeight: 6,
    radius: 0.4,
    random: () => 0.5
  });

  assert.equal(placements.length, 3);

  for (const p of placements) {
    assert.equal(p.x, 2);
    assert.equal(p.y, 1);
    assert.ok(p.z > 0);
    assert.equal(p.radius, 0.4);
  }
});

test("createUniformCirclePlacements honors region bounds and fixed radius", () => {
  let i = 0;
  const seq = [0, 1, 0, 1, 0, 1];
  const random = () => seq[i++ % seq.length];

  const [p] = createUniformCirclePlacements({
    count: 1,
    centerX: 0,
    centerY: 2,
    planeZ: 3,
    regionWidth: 8,
    regionHeight: 4,
    radius: 0.35,
    random
  });

  assert.equal(p.x, -4);
  assert.equal(p.y, 4);
  assert.equal(p.z, 3);
  assert.equal(p.radius, 0.35);
});

test("clampCircleRadius limits manual circle radius range", () => {
  assert.equal(clampCircleRadius(0.01), 0.08);
  assert.equal(clampCircleRadius(0.5), 0.5);
  assert.equal(clampCircleRadius(3), 1.2);
});

test("clampCircleCount limits and rounds circle quantity", () => {
  assert.equal(clampCircleCount(0), 1);
  assert.equal(clampCircleCount(40.2), 40);
  assert.equal(clampCircleCount(1000), 160);
  assert.equal(clampCircleCount(Number.NaN), 10);
});

test("createNearbyCirclePlacement respawns near target and keeps bounds", () => {
  const p = createNearbyCirclePlacement({
    originX: 2,
    originY: 1,
    planeZ: 3,
    radius: 0.3,
    centerX: 0,
    centerY: 2,
    regionWidth: 4,
    regionHeight: 4,
    maxOffset: 1,
    random: () => 1
  });

  assert.equal(p.x, 2);
  assert.equal(p.y, 2);
  assert.equal(p.z, 3);
  assert.equal(p.radius, 0.3);
});

test("createNearbyCirclePlacement respects explicit minY floor", () => {
  const p = createNearbyCirclePlacement({
    originX: 0,
    originY: 0.2,
    planeZ: 3,
    radius: 0.2,
    centerX: 0,
    centerY: 1,
    regionWidth: 4,
    regionHeight: 4,
    minY: 1.1,
    maxOffset: 0.5,
    random: () => 0
  });

  assert.equal(p.y, 1.1);
});
