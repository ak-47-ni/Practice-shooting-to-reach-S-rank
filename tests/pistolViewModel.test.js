import test from "node:test";
import assert from "node:assert/strict";
import { createPistolViewModel } from "../src/models/pistolViewModel.js";

test("createPistolViewModel builds a composed handgun mesh group", () => {
  const model = createPistolViewModel();

  assert.equal(model.children.length, 8);
  assert.equal(model.children.every((child) => child.isMesh), true);
});
