import { findNearestColor, fieldToImageData } from './utils.js';

/**
 * Stucki error diffusion dithering.
 * Wider kernel, more structure than Floyd-Steinberg.
 * @param {Float32Array} field - grayscale values 0.0-1.0
 * @param {number} width
 * @param {number} height
 * @param {Uint32Array} palette - ARGB colours
 * @returns {ImageData}
 */
export function stucki(field, width, height, palette) {
  const indices = new Uint8Array(width * height);
  const error = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const value = field[idx] + error[idx];
      const clamped = Math.max(0, Math.min(1, value));

      const colorIdx = findNearestColor(clamped, palette);
      indices[idx] = colorIdx;

      const color = palette[colorIdx];
      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;
      const colorLuminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const err = clamped - colorLuminance;

      // Stucki kernel (1/42 normalization)
      const dist = [
        [8, 4],
        [2, 4, 8, 4, 2],
        [1, 2, 4, 2, 1],
      ];

      const rightDists = dist[0];
      if (x + 1 < width) error[idx + 1] += err * rightDists[0] / 42;
      if (x + 2 < width) error[idx + 2] += err * rightDists[1] / 42;

      if (y + 1 < height) {
        const belowDists = dist[1];
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < width) {
            error[idx + width + dx] += err * belowDists[dx + 2] / 42;
          }
        }
      }

      if (y + 2 < height) {
        const below2Dists = dist[2];
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < width) {
            error[idx + 2 * width + dx] += err * below2Dists[dx + 2] / 42;
          }
        }
      }
    }
  }

  return fieldToImageData(indices, palette, width, height);
}
