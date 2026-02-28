const DEFAULT_PITCH_LIMIT = Math.PI / 2 - 0.01;

export function clampPitch(value, limit = DEFAULT_PITCH_LIMIT) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(Math.max(value, -limit), limit);
}

export function getMoveIntent(keys) {
  const forward = (keys.has("KeyW") ? 1 : 0) - (keys.has("KeyS") ? 1 : 0);
  const right = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
  const vertical =
    (keys.has("Space") || keys.has("KeyE") ? 1 : 0) -
    (keys.has("ControlLeft") || keys.has("ControlRight") || keys.has("KeyQ") ? 1 : 0);

  return { forward, right, vertical };
}
