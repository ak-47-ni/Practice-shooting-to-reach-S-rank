export function clampDeltaSeconds(delta, maxDelta = 1 / 30) {
  if (!Number.isFinite(delta) || delta < 0) {
    return 0;
  }

  return Math.min(delta, maxDelta);
}
