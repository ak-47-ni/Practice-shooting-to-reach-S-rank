export function clampCircleRadius(value, min = 0.08, max = 1.2) {
  if (!Number.isFinite(value)) {
    return 0.24;
  }

  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
}

export function clampCircleCount(value, min = 1, max = 160) {
  if (!Number.isFinite(value)) {
    return 10;
  }

  const rounded = Math.round(value);
  if (rounded < min) {
    return min;
  }

  if (rounded > max) {
    return max;
  }

  return rounded;
}

export function createUniformCirclePlacements({
  count,
  centerX,
  centerY,
  planeZ,
  regionWidth,
  regionHeight,
  radius,
  random = Math.random
}) {
  const placements = [];
  const fixedZ = planeZ > 0 ? planeZ : 0.01;

  for (let i = 0; i < count; i += 1) {
    const x = centerX + random() * regionWidth - regionWidth * 0.5;
    const y = centerY + random() * regionHeight - regionHeight * 0.5;
    placements.push({ x, y, z: fixedZ, radius });
  }

  return placements;
}

export function createNearbyCirclePlacement({
  originX,
  originY,
  planeZ,
  radius,
  centerX,
  centerY,
  regionWidth,
  regionHeight,
  minY = -Infinity,
  maxOffset = 1.2,
  random = Math.random
}) {
  const minX = centerX - regionWidth * 0.5;
  const maxX = centerX + regionWidth * 0.5;
  const minRegionY = centerY - regionHeight * 0.5;
  const maxY = centerY + regionHeight * 0.5;
  const finalMinY = Math.max(minY, minRegionY);

  const dx = (random() * 2 - 1) * maxOffset;
  const dy = (random() * 2 - 1) * maxOffset;

  const x = Math.min(maxX, Math.max(minX, originX + dx));
  const y = Math.min(maxY, Math.max(finalMinY, originY + dy));
  const z = planeZ > 0 ? planeZ : 0.01;

  return { x, y, z, radius };
}
