import { findNearestColor, fieldToImageData } from './utils.js';

/**
 * Floyd-Steinberg error diffusion dithering.
 * Most common error diffusion, softest look.
 * @param {Float32Array} field - grayscale values 0.0-1.0
 * @param {number} width
 * @param {number} height
 * @param {Uint32Array} palette - ARGB colours
 * @returns {ImageData}
 */
export function floydSteinberg(field, width, height, palette) {
  const indices = new Uint8Array(width * height);
  const error = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const value = field[idx] + error[idx];
      const clamped = Math.max(0, Math.min(1, value));

      const colorIdx = findNearestColor(clamped, palette);
      indices[idx] = colorIdx;

      // Compute quantization error
      const color = palette[colorIdx];
      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;
      const colorLuminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const err = clamped - colorLuminance;

      // Distribute error: 7/16 right, 3/16 below-left, 5/16 below, 1/16 below-right
      if (x + 1 < width) error[idx + 1] += err * 7 / 16;
      if (y + 1 < height) {
        if (x > 0) error[idx + width - 1] += err * 3 / 16;
        error[idx + width] += err * 5 / 16;
        if (x + 1 < width) error[idx + width + 1] += err * 1 / 16;
      }
    }
  }

  return fieldToImageData(indices, palette, width, height);
}
