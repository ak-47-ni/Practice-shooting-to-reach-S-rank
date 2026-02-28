const RECOIL_DURATION_SECONDS = 0.5;

function clamp01(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  if (value <= 0) {
    return 0;
  }

  if (value >= 1) {
    return 1;
  }

  return value;
}

function easeOutQuad(t) {
  return 1 - (1 - t) * (1 - t);
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) * 0.5;
}

export function getRecoilFrame(elapsedSeconds, durationSeconds = RECOIL_DURATION_SECONDS) {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    return {
      done: false,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 }
    };
  }

  const progress = clamp01(elapsedSeconds / durationSeconds);

  if (progress >= 1) {
    return {
      done: true,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 }
    };
  }

  const kickRatio = 0.25;
  let intensity;

  if (progress <= kickRatio) {
    intensity = easeOutQuad(progress / kickRatio);
  } else {
    const recovery = (progress - kickRatio) / (1 - kickRatio);
    intensity = 1 - easeInOutSine(recovery);
  }

  return {
    done: false,
    position: {
      x: 0,
      y: 0.018 * intensity,
      z: 0.06 * intensity
    },
    rotation: {
      x: 0.14 * intensity,
      y: 0,
      z: 0.03 * intensity
    }
  };
}

export function getRecoilDurationSeconds() {
  return RECOIL_DURATION_SECONDS;
}
