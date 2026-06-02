/**
 * Generate patterns.
 * @param {object} params - { type: 'checkerboard' | 'stripes-h' | 'stripes-v' | 'dots', size, value0, value1 }
 * @param {number} width
 * @param {number} height
 * @returns {Float32Array} - grayscale values 0.0-1.0
 */
export function pattern(params, width, height) {
  const field = new Float32Array(width * height);
  const { type = 'checkerboard', size = 8, value0 = 0, value1 = 1 } = params;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let value = value0;

      if (type === 'checkerboard') {
        const cx = Math.floor(x / size);
        const cy = Math.floor(y / size);
        value = (cx + cy) % 2 === 0 ? value0 : value1;
      } else if (type === 'stripes-h') {
        const cy = Math.floor(y / size);
        value = cy % 2 === 0 ? value0 : value1;
      } else if (type === 'stripes-v') {
        const cx = Math.floor(x / size);
        value = cx % 2 === 0 ? value0 : value1;
      } else if (type === 'dots') {
        const cx = Math.floor(x / size);
        const cy = Math.floor(y / size);
        const lx = x % size;
        const ly = y % size;
        const dist = Math.hypot(lx - size / 2, ly - size / 2);
        value = dist < size / 3 ? value1 : value0;
      }

      field[y * width + x] = Math.max(0, Math.min(1, value));
    }
  }

  return field;
}
