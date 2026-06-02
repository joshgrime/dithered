import LZString from 'lz-string';

/**
 * Encode params to URL hash string.
 * @param {object} paramsState
 * @param {object} paletteState
 * @param {object} canvasState
 * @returns {string}
 */
export function encodeState(paramsState, paletteState, canvasState) {
  const state = {
    p: paramsState,
    pal: paletteState.activeId,
    c: { w: canvasState.width, h: canvasState.height },
  };

  const json = JSON.stringify(state);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `v1:${compressed}`;
}

/**
 * Decode URL hash string to params.
 * @param {string} hash
 * @returns {object|null}
 */
export function decodeState(hash) {
  if (!hash || !hash.startsWith('v1:')) return null;

  try {
    const compressed = hash.substring(3);
    const json = LZString.decompressFromEncodedURIComponent(compressed);
    return json ? JSON.parse(json) : null;
  } catch (e) {
    console.error('Failed to decode state:', e);
    return null;
  }
}

/**
 * Apply decoded state to stores.
 */
export function applyDecodedState(decoded, paramsState, paletteState, canvasState) {
  if (!decoded) return;

  if (decoded.p) Object.assign(paramsState, decoded.p);
  if (decoded.pal) paletteState.activeId = decoded.pal;
  if (decoded.c) {
    canvasState.width = decoded.c.w || canvasState.width;
    canvasState.height = decoded.c.h || canvasState.height;
  }
}
