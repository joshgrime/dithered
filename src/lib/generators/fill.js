/**
 * Generate a flat fill.
 * @param {object} params - { value: 0-1 }
 * @param {number} width
 * @param {number} height
 * @returns {Float32Array} - grayscale values 0.0-1.0
 */
export function fill(params, width, height) {
  const field = new Float32Array(width * height);
  const value = Math.max(0, Math.min(1, params.value));

  for (let i = 0; i < field.length; i++) {
    field[i] = value;
  }

  return field;
}
