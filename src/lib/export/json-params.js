/**
 * Export to JSON (parameters for gallery submission).
 * @param {object} params
 * @param {object} paletteState
 * @param {object} animationState
 * @returns {string}
 */
export function exportJSON(params, paletteState, animationState) {
  const obj = {
    version: 1,
    timestamp: new Date().toISOString(),
    canvas: {
      width: params.width || 128,
      height: params.height || 128,
    },
    palette: {
      activeId: paletteState.activeId,
      customColors: paletteState.customColors,
    },
    params: {
      algorithm: params.algorithm,
      layers: params.layers,
    },
    animation: animationState ? {
      enabled: animationState.enabled,
      frameCount: animationState.frameCount,
      fps: animationState.fps,
      keyframes: animationState.keyframes,
    } : null,
  };

  return JSON.stringify(obj, null, 2);
}
