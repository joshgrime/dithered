import { gameboy } from './gameboy.js';
import { pico8 } from './pico8.js';
import { cga } from './cga.js';
import { nes } from './nes.js';
import { c64 } from './c64.js';
import { ega } from './ega.js';
import { windows } from './windows.js';
import { apple } from './apple.js';
import { shadcnPalettes } from './shadcn.js';

// Flat id → colour-array map (all selectable palettes)
const technology = { gameboy, pico8, cga, ega, nes, c64, windows, apple };

const shadcn = {};
for (const [name, colors] of Object.entries(shadcnPalettes)) {
  shadcn[`shadcn-${name}`] = colors;
}

export const BUILT_IN_PALETTES = Object.freeze({ ...technology, ...shadcn });

export const PALETTE_NAMES = Object.freeze(Object.keys(BUILT_IN_PALETTES));

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Grouped structure for the dropdown (with unselectable category separators)
export const PALETTE_GROUPS = Object.freeze([
  {
    label: 'Technology',
    palettes: [
      { id: 'gameboy', label: 'Game Boy' },
      { id: 'pico8', label: 'PICO-8' },
      { id: 'cga', label: 'CGA' },
      { id: 'ega', label: 'EGA' },
      { id: 'nes', label: 'NES' },
      { id: 'c64', label: 'Commodore 64' },
      { id: 'windows', label: 'Windows' },
      { id: 'apple', label: 'Apple' },
    ],
  },
  {
    label: 'shadcn',
    palettes: Object.keys(shadcnPalettes).map((name) => ({
      id: `shadcn-${name}`,
      label: capitalize(name),
    })),
  },
]);

/**
 * Load a palette by ID.
 * @param {string} id - palette name or 'custom'
 * @param {number[]} customColors - custom palette if id is 'custom'
 * @returns {number[]}
 */
export function loadPalette(id, customColors) {
  if (id === 'custom' && customColors) {
    return customColors;
  }
  return BUILT_IN_PALETTES[id] || BUILT_IN_PALETTES.gameboy;
}
