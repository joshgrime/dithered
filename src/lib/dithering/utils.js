/**
 * Find the nearest colour in a palette to a grayscale value.
 * @param {number} grayValue - 0.0 to 1.0
 * @param {Uint32Array} palette - ARGB colour integers
 * @returns {number} - palette index
 */
export function findNearestColor(grayValue, palette) {
  let minDistance = Infinity;
  let nearestIndex = 0;

  for (let i = 0; i < palette.length; i++) {
    const c = palette[i];
    const r = (c >> 16) & 0xff;
    const g = (c >> 8) & 0xff;
    const b = c & 0xff;

    // Grayscale perceived luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const dist = Math.abs(grayValue - luminance);

    if (dist < minDistance) {
      minDistance = dist;
      nearestIndex = i;
    }
  }

  return nearestIndex;
}

/**
 * Clamp a value between min and max.
 */
export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Convert a palette-index array to ImageData.
 * @param {Uint8Array} indices - palette indices
 * @param {Uint32Array} palette - ARGB
 * @param {number} width
 * @param {number} height
 * @returns {ImageData}
 */
export function fieldToImageData(indices, palette, width, height) {
  const imageData = makeImageData(width, height);
  const data = imageData.data;

  for (let i = 0; i < indices.length; i++) {
    const colorIdx = indices[i];
    const color = palette[colorIdx];

    const dataIdx = i * 4;
    data[dataIdx] = (color >> 16) & 0xff; // R
    data[dataIdx + 1] = (color >> 8) & 0xff; // G
    data[dataIdx + 2] = color & 0xff; // B
    data[dataIdx + 3] = 0xff; // A
  }

  return imageData;
}

/**
 * Create an empty ImageData object (cross-environment compatible).
 */
export function makeImageData(width, height) {
  if (typeof ImageData !== 'undefined') {
    return new ImageData(width, height);
  }
  // Node.js fallback (when using node-canvas)
  return {
    width,
    height,
    data: new Uint8ClampedArray(width * height * 4),
  };
}
