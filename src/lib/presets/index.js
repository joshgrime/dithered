import { skyDay, skySunset, skyNight } from './sky.js';
import { cloudsFluffy, cloudsFlat, cloudsWispy } from './clouds.js';
import { waterOcean, waterLake, waterRipples } from './water.js';
import { groundDirt, groundSand, groundRocky } from './ground.js';
import { grassLush, grassWild, grassDry } from './grass.js';
import { stoneBrick, stoneCobble, stoneRough } from './stone.js';

export const PRESETS = Object.freeze({
  skyDay,
  skySunset,
  skyNight,
  cloudsFluffy,
  cloudsFlat,
  cloudsWispy,
  waterOcean,
  waterLake,
  waterRipples,
  groundDirt,
  groundSand,
  groundRocky,
  grassLush,
  grassWild,
  grassDry,
  stoneBrick,
  stoneCobble,
  stoneRough,
});

export const PRESET_NAMES = Object.freeze(Object.keys(PRESETS));

/**
 * Apply a preset to the params state.
 * @param {string} presetId
 * @param {object} paramsState
 * @param {object} paletteState
 */
export function applyPreset(presetId, paramsState, paletteState) {
  const preset = PRESETS[presetId];
  if (!preset) return;

  paramsState.layers = JSON.parse(JSON.stringify(preset.layers)); // deep clone
  paramsState.algorithm = preset.algorithm;
  paletteState.activeId = preset.palette;
}
