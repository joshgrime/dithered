import { findNearestColor, fieldToImageData } from './utils.js';

/**
 * Atkinson error diffusion dithering.
 * ColoRMPS-style, very aggressive, classic Mac look.
 * @param {Float32Array} field - grayscale values 0.0-1.0
 * @param {number} width
 * @param {number} height
 * @param {Uint32Array} palette - ARGB colours
 * @returns {ImageData}
 */
export function atkinson(field, width, height, palette) {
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
      const err = (clamped - colorLuminance) * 0.75; // 3/4 of error

      // Atkinson kernel (1/8 normalization)
      if (x + 1 < width) error[idx + 1] += err * 1 / 8;
      if (x + 2 < width) error[idx + 2] += err * 1 / 8;

      if (y + 1 < height) {
        error[idx + width] += err * 1 / 8;
        if (x + 1 < width) error[idx + width + 1] += err * 1 / 8;
        if (x > 0) error[idx + width - 1] += err * 1 / 8;
      }

      if (y + 2 < height) {
        error[idx + 2 * width] += err * 1 / 8;
      }
    }
  }

  return fieldToImageData(indices, palette, width, height);
}
