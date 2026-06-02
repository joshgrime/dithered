export let animationState = $state({
  enabled: false,
  frameCount: 2,
  fps: 12,
  currentFrame: 0,
  playing: false,
  keyframes: [
    { frameIndex: 0, overrides: {} },
    { frameIndex: 1, overrides: {} },
  ],
});

export function getFrameParams(paramsState, animationState, frameIndex) {
  if (!animationState.enabled || frameIndex >= animationState.frameCount) {
    return paramsState;
  }

  // Find keyframes before and after this frame
  const kf = animationState.keyframes.sort((a, b) => a.frameIndex - b.frameIndex);
  let prevKF = kf[0];
  let nextKF = kf[kf.length - 1];
  let t = 0;

  for (let i = 0; i < kf.length - 1; i++) {
    if (frameIndex >= kf[i].frameIndex && frameIndex <= kf[i + 1].frameIndex) {
      prevKF = kf[i];
      nextKF = kf[i + 1];
      const range = nextKF.frameIndex - prevKF.frameIndex;
      t = (frameIndex - prevKF.frameIndex) / range;
      break;
    }
  }

  // Interpolate between keyframes (linear)
  const interpolated = JSON.parse(JSON.stringify(paramsState));

  // Apply overrides and interpolation
  if (prevKF.overrides) {
    for (const key in prevKF.overrides) {
      setNestedValue(interpolated, key, prevKF.overrides[key]);
    }
  }

  if (nextKF.overrides && t > 0) {
    for (const key in nextKF.overrides) {
      const prevVal = getNestedValue(interpolated, key) || prevKF.overrides[key] || 0;
      const nextVal = nextKF.overrides[key];
      if (typeof nextVal === 'number') {
        const interpolated_val = prevVal + (nextVal - prevVal) * t;
        setNestedValue(interpolated, key, interpolated_val);
      }
    }
  }

  return interpolated;
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((current, part) => current?.[part], obj);
}

function setNestedValue(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]]) current[parts[i]] = {};
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
}
