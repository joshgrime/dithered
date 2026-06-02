import { createNoise2D } from 'simplex-noise';

/**
 * Generate simplex noise.
 * @param {object} params - { scale, octaves, persistence, seed, offsetX, offsetY }
 * @param {number} width
 * @param {number} height
 * @returns {Float32Array} - grayscale values 0.0-1.0
 */
export function noise(params, width, height) {
  const field = new Float32Array(width * height);
  const { scale = 1, octaves = 1, persistence = 0.5, seed = 0, offsetX = 0, offsetY = 0, wrapEdges = false } = params;

  const noise2D = createNoise2D(() => seed * 0.0001);

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let value = 0;
      let amplitude = 1;
      let frequency = 1;
      let maxAmplitude = 0;

      for (let i = 0; i < octaves; i++) {
        const sx = (x + offsetX) / (scale * 64) * frequency;
        const sy = (y + offsetY) / (scale * 64) * frequency;

        // Wrap for seamless tiling
        let noiseVal;
        if (wrapEdges) {
          const sxWrap = (sx / (Math.PI * 2)) * (Math.PI * 2);
          const syWrap = (sy / (Math.PI * 2)) * (Math.PI * 2);
          noiseVal = noise2D(Math.sin(sxWrap) * 10, Math.cos(syWrap) * 10);
        } else {
          noiseVal = noise2D(sx, sy);
        }

        value += noiseVal * amplitude;
        maxAmplitude += amplitude;

        amplitude *= persistence;
        frequency *= 2;
      }

      value /= maxAmplitude;
      field[y * width + x] = value;

      minVal = Math.min(minVal, value);
      maxVal = Math.max(maxVal, value);
    }
  }

  // Normalize to 0-1
  const range = maxVal - minVal;
  for (let i = 0; i < field.length; i++) {
    field[i] = (field[i] - minVal) / (range || 1);
  }

  return field;
}
