const EPSILON = 1e-4;

function toAABB(position, halfSize) {
  return {
    min: {
      x: position.x - halfSize.x,
      y: position.y - halfSize.y,
      z: position.z - halfSize.z
    },
    max: {
      x: position.x + halfSize.x,
      y: position.y + halfSize.y,
      z: position.z + halfSize.z
    }
  };
}

export function intersectsAABB(a, b) {
  return !(
    a.max.x <= b.min.x ||
    a.min.x >= b.max.x ||
    a.max.y <= b.min.y ||
    a.min.y >= b.max.y ||
    a.max.z <= b.min.z ||
    a.min.z >= b.max.z
  );
}

export function moveAndCollideAABB(position, halfSize, delta, colliders) {
  const next = { x: position.x, y: position.y, z: position.z };
  const collisions = { x: false, y: false, z: false };
  let grounded = false;

  const axes = ["x", "y", "z"];

  for (const axis of axes) {
    next[axis] += delta[axis];

    for (const collider of colliders) {
      const box = toAABB(next, halfSize);

      if (!intersectsAABB(box, collider)) {
        continue;
      }

      if (delta[axis] > 0) {
        next[axis] = collider.min[axis] - halfSize[axis] - EPSILON;
      } else if (delta[axis] < 0) {
        next[axis] = collider.max[axis] + halfSize[axis] + EPSILON;
        if (axis === "y") {
          grounded = true;
        }
      }

      collisions[axis] = true;
    }
  }

  return { position: next, collisions, grounded };
}
