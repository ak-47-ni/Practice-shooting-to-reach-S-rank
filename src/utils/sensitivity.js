const BASE_MOUSE_DPI = 96;

export function estimateMouseDpi(devicePixelRatio) {
  if (!Number.isFinite(devicePixelRatio) || devicePixelRatio <= 0) {
    return BASE_MOUSE_DPI;
  }

  return BASE_MOUSE_DPI * devicePixelRatio;
}

export function clampCameraSpeedSetting(value, min = 0.2, max = 3) {
  if (!Number.isFinite(value)) {
    return 1;
  }

  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
}

export function computeDpiAdjustedLookSpeed(baseLookSpeed, speedSetting, devicePixelRatio) {
  const setting = clampCameraSpeedSetting(speedSetting);
  const dpi = estimateMouseDpi(devicePixelRatio);

  return baseLookSpeed * setting * (BASE_MOUSE_DPI / dpi);
}
