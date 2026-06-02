import { fill } from './fill.js';
import { gradient } from './gradient.js';
import { noise } from './noise.js';
import { pattern } from './pattern.js';
import { blend } from './blend.js';

export const GENERATORS = Object.freeze({
  fill,
  gradient,
  noise,
  pattern,
  blend,
});

/**
 * Get a generator by type.
 * @param {string} type
 * @returns {Function}
 */
export function getGenerator(type) {
  return GENERATORS[type];
}
