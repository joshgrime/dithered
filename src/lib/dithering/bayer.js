import { findNearestColor, fieldToImageData, makeImageData } from './utils.js';

const BAYER_4X4 = Object.freeze([
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]);

const BAYER_8X8 = Object.freeze([
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]);

/**
 * Apply Bayer 4x4 ordered dithering.
 * @param {Float32Array} field - grayscale values 0.0-1.0
 * @param {number} width
 * @param {number} height
 * @param {Uint32Array} palette - ARGB colours
 * @returns {ImageData}
 */
export function bayer4(field, width, height, palette) {
  return applyBayer(field, width, height, palette, BAYER_4X4, 16);
}

/**
 * Apply Bayer 8x8 ordered dithering.
 */
export function bayer8(field, width, height, palette) {
  return applyBayer(field, width, height, palette, BAYER_8X8, 64);
}

function applyBayer(field, width, height, palette, matrix, maxValue) {
  if (!matrix || !Array.isArray(matrix)) {
    throw new Error(`Invalid Bayer matrix: ${typeof matrix}`);
  }

  const size = matrix.length;
  if (size === 0) {
    throw new Error('Empty Bayer matrix');
  }

  const indices = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const grayValue = field[idx];

      // Get threshold from Bayer matrix
      const matrixX = x % size;
      const matrixY = y % size;

      if (!matrix[matrixY]) {
        throw new Error(`Matrix row ${matrixY} is undefined (matrix.length=${matrix.length})`);
      }

      const threshold = matrix[matrixY][matrixX] / maxValue;

      // Dithered value
      const ditheredValue = grayValue + (threshold - 0.5) * 0.5;
      const clamped = Math.max(0, Math.min(1, ditheredValue));

      indices[idx] = findNearestColor(clamped, palette);
    }
  }

  return fieldToImageData(indices, palette, width, height);
}
