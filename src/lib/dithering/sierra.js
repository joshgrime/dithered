import { findNearestColor, fieldToImageData } from './utils.js';

/**
 * Sierra error diffusion dithering (3-row).
 * Balance between Floyd-Steinberg and Stucki.
 * @param {Float32Array} field - grayscale values 0.0-1.0
 * @param {number} width
 * @param {number} height
 * @param {Uint32Array} palette - ARGB colours
 * @returns {ImageData}
 */
export function sierra(field, width, height, palette) {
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

      // Sierra kernel (1/32 normalization)
      const dist = [
        [5, 3],
        [2, 4, 5, 4, 2],
        [2, 3, 2],
      ];

      if (x + 1 < width) error[idx + 1] += err * dist[0][0] / 32;
      if (x + 2 < width) error[idx + 2] += err * dist[0][1] / 32;

      if (y + 1 < height) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < width) {
            error[idx + width + dx] += err * dist[1][dx + 2] / 32;
          }
        }
      }

      if (y + 2 < height) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < width) {
            error[idx + 2 * width + dx] += err * dist[2][dx + 1] / 32;
          }
        }
      }
    }
  }

  return fieldToImageData(indices, palette, width, height);
}

/**
 * Sierra Lite error diffusion dithering (2-row).
 * Faster and more aggressive than full Sierra.
 * @param {Float32Array} field - grayscale values 0.0-1.0
 * @param {number} width
 * @param {number} height
 * @param {Uint32Array} palette - ARGB colours
 * @returns {ImageData}
 */
export function sierra2(field, width, height, palette) {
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

      // Sierra-2 (lite) kernel (1/16 normalization)
      if (x + 1 < width) error[idx + 1] += err * 4 / 16;
      if (x + 2 < width) error[idx + 2] += err * 3 / 16;

      if (y + 1 < height) {
        if (x > 0) error[idx + width - 1] += err * 1 / 16;
        error[idx + width] += err * 2 / 16;
        if (x + 1 < width) error[idx + width + 1] += err * 2 / 16;
      }
    }
  }

  return fieldToImageData(indices, palette, width, height);
}
