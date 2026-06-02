/**
 * Blend two grayscale fields.
 * @param {Float32Array} field1
 * @param {Float32Array} field2
 * @param {string} mode - 'multiply' | 'add' | 'screen' | 'overlay'
 * @returns {Float32Array}
 */
export function blend(field1, field2, mode = 'multiply') {
  const result = new Float32Array(field1.length);

  for (let i = 0; i < field1.length; i++) {
    const a = field1[i];
    const b = field2[i];
    let value;

    if (mode === 'multiply') {
      value = a * b;
    } else if (mode === 'add') {
      value = a + b;
    } else if (mode === 'screen') {
      value = 1 - (1 - a) * (1 - b);
    } else if (mode === 'overlay') {
      value = a < 0.5 ? 2 * a * b : 1 - 2 * (1 - a) * (1 - b);
    } else {
      value = a;
    }

    result[i] = Math.max(0, Math.min(1, value));
  }

  return result;
}
