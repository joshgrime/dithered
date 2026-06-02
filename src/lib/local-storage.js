const STORAGE_KEY = 'dithered_state_v1';
const AUTOSAVE_INTERVAL = 2000; // 2 seconds

/**
 * Save state to localStorage.
 */
export function saveState(paramsState, paletteState, canvasState) {
  const state = {
    p: paramsState,
    pal: paletteState.activeId,
    c: { w: canvasState.width, h: canvasState.height },
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

/**
 * Load state from localStorage.
 */
export function loadState() {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : null;
  } catch (e) {
    console.warn('Failed to load state:', e);
    return null;
  }
}

/**
 * Clear saved state from localStorage.
 */
export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('Failed to clear state:', e);
  }
}

/**
 * Apply loaded state to stores.
 */
export function applyLoadedState(loaded, paramsState, paletteState, canvasState) {
  if (!loaded) return;

  if (loaded.p) Object.assign(paramsState, loaded.p);
  if (loaded.pal) paletteState.activeId = loaded.pal;
  if (loaded.c) {
    canvasState.width = loaded.c.w || canvasState.width;
    canvasState.height = loaded.c.h || canvasState.height;
  }
}

/**
 * Setup autosave.
 */
export function setupAutosave(paramsState, paletteState, canvasState) {
  let autosaveTimer = null;

  const triggerAutosave = () => {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      saveState(paramsState, paletteState, canvasState);
    }, AUTOSAVE_INTERVAL);
  };

  // Trigger autosave on state changes (this would be called from App.svelte)
  return triggerAutosave;
}
