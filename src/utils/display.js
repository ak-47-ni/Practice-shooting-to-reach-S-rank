export function clampDevicePixelRatio(value, max = 2) {
  if (!Number.isFinite(value) || value <= 0) {
    return 1;
  }

  return Math.min(value, max);
}
