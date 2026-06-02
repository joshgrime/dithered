/**
 * Generate a gradient.
 * @param {object} params - { type: 'linear' | 'radial' | 'angular', angle: 0-360, stops: [{position, value}...] }
 * @param {number} width
 * @param {number} height
 * @returns {Float32Array} - grayscale values 0.0-1.0
 */
export function gradient(params, width, height) {
  const field = new Float32Array(width * height);
  const { type = 'linear', angle = 0, stops = [] } = params;

  if (stops.length === 0) {
    for (let i = 0; i < field.length; i++) field[i] = 0.5;
    return field;
  }

  // Sort stops by position
  const sorted = [...stops].sort((a, b) => a.position - b.position);

  const cx = width / 2;
  const cy = height / 2;
  const maxDist = Math.hypot(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let t = 0; // position along gradient 0-1

      if (type === 'linear') {
        const rad = (angle * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = Math.sin(rad);
        const proj = (x - cx) * dx + (y - cy) * dy;
        t = (proj / maxDist + 0.5) % 1;
      } else if (type === 'radial') {
        const dist = Math.hypot(x - cx, y - cy);
        t = dist / (maxDist / 2);
      } else if (type === 'angular') {
        t = (Math.atan2(y - cy, x - cx) / (2 * Math.PI) + 1) % 1;
      }

      // Interpolate stops
      let value = 0.5;
      for (let i = 0; i < sorted.length - 1; i++) {
        const s0 = sorted[i];
        const s1 = sorted[i + 1];
        if (t >= s0.position && t <= s1.position) {
          const local = (t - s0.position) / (s1.position - s0.position);
          value = s0.value + local * (s1.value - s0.value);
          break;
        }
      }

      const idx = y * width + x;
      field[idx] = Math.max(0, Math.min(1, value));
    }
  }

  return field;
}
