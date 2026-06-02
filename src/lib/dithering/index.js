import { bayer4, bayer8 } from './bayer.js';
import { floydSteinberg } from './floyd-steinberg.js';
import { stucki } from './stucki.js';
import { atkinson } from './atkinson.js';
import { sierra, sierra2 } from './sierra.js';

export const ALGORITHMS = Object.freeze({
  'bayer4': bayer4,
  'bayer8': bayer8,
  'floyd-steinberg': floydSteinberg,
  'stucki': stucki,
  'atkinson': atkinson,
  'sierra': sierra,
});

export const ALGORITHM_NAMES = Object.freeze(Object.keys(ALGORITHMS));

// Labeled options for dithering dropdowns (global + per-layer).
export const DITHER_OPTIONS = [
  { value: 'bayer4', label: 'Bayer 4×4' },
  { value: 'bayer8', label: 'Bayer 8×8' },
  { value: 'floyd-steinberg', label: 'Floyd–Steinberg' },
  { value: 'stucki', label: 'Stucki' },
  { value: 'atkinson', label: 'Atkinson' },
  { value: 'sierra', label: 'Sierra' },
];

/**
 * Get a dithering algorithm by name.
 * @param {string} name
 * @returns {Function} - dithering function
 */
export function getDitherer(name) {
  return ALGORITHMS[name];
}
