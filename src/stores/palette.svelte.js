import { BUILT_IN_PALETTES } from '../lib/palettes/index.js';

export let paletteState = $state({
  activeId: 'gameboy',
  customColors: [],
});

export function getColors() {
  if (paletteState.activeId === 'custom') {
    return paletteState.customColors;
  }
  return BUILT_IN_PALETTES[paletteState.activeId] || BUILT_IN_PALETTES.gameboy;
}
