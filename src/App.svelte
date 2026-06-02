<script>
  import { onMount } from 'svelte';
  import { canvasState } from './stores/canvas.svelte.js';
  import { paletteState, getColors } from './stores/palette.svelte.js';
  import { paramsState } from './stores/params.svelte.js';
  import { PRESETS, PRESET_NAMES, applyPreset } from './lib/presets/index.js';
  import { PALETTE_GROUPS } from './lib/palettes/index.js';
  import { exportState } from './stores/export.svelte.js';
  import { exportAs, EXPORT_FORMATS } from './lib/export/index.js';
  import { DITHER_OPTIONS } from './lib/dithering/index.js';
  import { encodeState, decodeState, applyDecodedState } from './lib/url-state.js';
  import { loadState, applyLoadedState, saveState, clearState } from './lib/local-storage.js';
  import { historyState, pushHistory, undo, redo } from './stores/history.svelte.js';
  import MainCanvas from './components/canvas/MainCanvas.svelte';
  import LayerStack from './components/controls/LayerStack.svelte';

  let lastImageData = $state(null);
  let renderStart = 0;
  let toast = $state('');
  let toastTimer;

  // Palette colours as hex strings for swatch preview
  const swatches = $derived(
    getColors().map((c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6))
  );

  // The render job — a plain (snapshotted) object, safe to post to the Worker.
  // Reading $state.snapshot deep-tracks every nested param so any change re-renders.
  const job = $derived.by(() => {
    const snap = $state.snapshot(paramsState);
    return {
      layers: snap.layers,
      algorithm: snap.algorithm,
      width: canvasState.width,
      height: canvasState.height,
      palette: getColors(),
    };
  });

  // Track render timing + busy state when a new job is dispatched.
  $effect(() => {
    job;
    renderStart = performance.now();
    canvasState.renderBusy = true;
  });

  function handleRender(imageData) {
    canvasState.renderBusy = false;
    canvasState.lastRenderMs = Math.round(performance.now() - renderStart);
    if (imageData) lastImageData = imageData;
  }

  function showToast(msg) {
    toast = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ''), 2000);
  }

  // Persistence: debounced autosave + URL hash + history push
  let lastSnapStr = null;
  let saveTimer;
  $effect(() => {
    const snap = $state.snapshot(paramsState);
    const palId = paletteState.activeId;
    const w = canvasState.width;
    const h = canvasState.height;
    const str = JSON.stringify({ snap, palId, w, h });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (str !== lastSnapStr) {
        if (lastSnapStr !== null) pushHistory(paramsState, historyState);
        lastSnapStr = str;
      }
      saveState(paramsState, paletteState, canvasState);
      window.history.replaceState(
        null,
        '',
        '#' + encodeState(paramsState, paletteState, canvasState)
      );
    }, 800);
  });

  function handleKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(paramsState, historyState);
      else undo(paramsState, historyState);
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      handleExport();
    }
  }

  onMount(() => {
    const hash = window.location.hash.substring(1);
    const decoded = decodeState(hash);
    if (decoded) {
      applyDecodedState(decoded, paramsState, paletteState, canvasState);
    } else {
      const loaded = loadState();
      if (loaded) applyLoadedState(loaded, paramsState, paletteState, canvasState);
    }
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });

  async function handleExport() {
    if (!lastImageData) return;
    exportState.inProgress = true;
    try {
      const result = await exportAs(
        exportState.format,
        lastImageData,
        $state.snapshot(paramsState),
        getColors(),
        $state.snapshot(paletteState),
        null
      );

      if (result.blob) {
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported ${result.filename}`);
      } else if (result.text) {
        exportState.codePreview = result.text;
        try {
          await navigator.clipboard.writeText(result.text);
          showToast('Code copied to clipboard');
        } catch {
          showToast('Code ready (copy failed)');
        }
      }
    } finally {
      exportState.inProgress = false;
    }
  }

  function resetAll() {
    const ok = window.confirm(
      'Reset everything to defaults?\n\nThis clears your current texture, layers, palette, canvas size, and saved work. This cannot be undone.'
    );
    if (!ok) return;

    paramsState.algorithm = 'bayer4';
    paramsState.layers = [
      { id: 'layer-0', type: 'fill', enabled: true, opacity: 1, params: { value: 0.5, shape: 'full' } },
    ];
    paramsState.blendMode = 'replace';

    paletteState.activeId = 'gameboy';
    paletteState.customColors = [];

    canvasState.width = 128;
    canvasState.height = 128;
    canvasState.zoom = 4;
    canvasState.showTilePreview = false;

    historyState.past = [];
    historyState.future = [];

    exportState.codePreview = null;
    lastImageData = null;

    clearState();
    window.history.replaceState(null, '', window.location.pathname);
    lastSnapStr = null;
    showToast('Reset to defaults');
  }

  function shareUrl() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(
      () => showToast('Share URL copied'),
      () => showToast('Copy failed')
    );
  }

  const ZOOMS = [1, 2, 4, 8, 16];
</script>

<div class="app">
  <header>
    <div class="brand">
      <span class="logo">▚</span>
      <div>
        <h1>Dithered</h1>
        <p>Pixel art texture generator</p>
      </div>
    </div>
    <div class="status">
      <button class="ghost" title="Undo (Ctrl+Z)" onclick={() => undo(paramsState, historyState)}>↶</button>
      <button class="ghost" title="Redo (Ctrl+Shift+Z)" onclick={() => redo(paramsState, historyState)}>↷</button>
      <button class="ghost danger" title="Reset everything to defaults" onclick={resetAll}>Reset</button>
      <span class="perf" class:busy={canvasState.renderBusy}>
        {canvasState.renderBusy ? 'rendering…' : `${canvasState.lastRenderMs} ms`}
      </span>
    </div>
  </header>

  <div class="workspace">
    <main class="canvas-area">
      <MainCanvas
        {job}
        zoom={canvasState.zoom}
        showGrid={canvasState.showTilePreview}
        onRender={handleRender}
      />
    </main>

    <aside class="sidebar">
      <section>
        <h3>Preset</h3>
        <select
          value=""
          onchange={(e) => {
            if (e.target.value) {
              applyPreset(e.target.value, paramsState, paletteState);
              e.target.value = '';
            }
          }}
        >
          <option value="">Choose a preset…</option>
          {#each PRESET_NAMES as id}
            <option value={id}>{PRESETS[id].name}</option>
          {/each}
        </select>
      </section>

      <section>
        <h3>Palette</h3>
        <select bind:value={paletteState.activeId}>
          {#each PALETTE_GROUPS as group}
            <optgroup label={group.label}>
              {#each group.palettes as p}
                <option value={p.id}>{p.label}</option>
              {/each}
            </optgroup>
          {/each}
        </select>
        <div class="swatches">
          {#each swatches as color}
            <span class="swatch" style="background: {color}"></span>
          {/each}
        </div>
      </section>

      <section>
        <h3>Dithering</h3>
        <select bind:value={paramsState.algorithm}>
          {#each DITHER_OPTIONS as opt}
            <option value={opt.value}>{opt.label}</option>
          {/each}
        </select>
        <p class="field-hint">Default for all layers. Noise layers can override this.</p>
      </section>

      <section>
        <h3>Canvas</h3>
        <div class="size-row">
          <input type="number" min="8" max="2048" bind:value={canvasState.width} />
          <span class="times">×</span>
          <input type="number" min="8" max="2048" bind:value={canvasState.height} />
        </div>
        <div class="size-presets">
          {#each [32, 64, 128, 256] as s}
            <button
              class:active={canvasState.width === s && canvasState.height === s}
              onclick={() => {
                canvasState.width = s;
                canvasState.height = s;
              }}>{s}</button
            >
          {/each}
        </div>
        <div class="zoom-row">
          <span class="zoom-label">Zoom</span>
          {#each ZOOMS as z}
            <button class:active={canvasState.zoom === z} onclick={() => (canvasState.zoom = z)}
              >{z}×</button
            >
          {/each}
        </div>
      </section>

      <section>
        <h3>Layers</h3>
        <LayerStack />
      </section>

      <section>
        <h3>Export</h3>
        <select bind:value={exportState.format}>
          {#each EXPORT_FORMATS as fmt}
            <option value={fmt.id}>{fmt.label}</option>
          {/each}
        </select>
        <div class="export-actions">
          <button class="primary" onclick={handleExport} disabled={exportState.inProgress}>
            {exportState.inProgress ? 'Exporting…' : 'Export'}
          </button>
          <button class="ghost wide" onclick={shareUrl}>Share URL</button>
        </div>
        {#if exportState.codePreview}
          <pre class="code-preview">{exportState.codePreview.slice(0, 400)}{exportState.codePreview
              .length > 400
              ? '\n…'
              : ''}</pre>
        {/if}
      </section>
    </aside>
  </div>

  {#if toast}
    <div class="toast">{toast}</div>
  {/if}
</div>

<style>
  .app {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: var(--bg);
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 18px;
    background: var(--panel);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .logo {
    font-size: 26px;
    color: var(--accent);
    line-height: 1;
  }
  h1 {
    font-size: 18px;
    letter-spacing: 0.5px;
  }
  .brand p {
    margin: 0;
    font-size: 11px;
    color: var(--text-faint);
  }

  .status {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .perf {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--text-faint);
    min-width: 72px;
    text-align: right;
  }
  .perf.busy {
    color: var(--accent);
  }

  .workspace {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  .canvas-area {
    flex: 1;
    min-width: 0;
    position: relative;
  }

  .sidebar {
    width: 320px;
    flex-shrink: 0;
    background: var(--panel);
    border-left: 1px solid var(--border);
    overflow-y: auto;
    padding: 4px 0 40px;
  }

  section {
    padding: 16px 18px;
    border-bottom: 1px solid var(--border);
  }

  h3 {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: var(--text-faint);
    margin-bottom: 10px;
  }

  select {
    width: 100%;
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 7px 8px;
    border-radius: var(--radius-sm);
    font-size: 13px;
  }
  select:focus {
    outline: none;
    border-color: var(--accent);
  }

  .field-hint {
    margin: 8px 0 0;
    font-size: 11px;
    color: var(--text-faint);
    line-height: 1.4;
  }

  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
    margin-top: 10px;
  }
  .swatch {
    width: 18px;
    height: 18px;
    border-radius: 3px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  }

  .size-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .size-row input {
    flex: 1;
    width: 100%;
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 7px 8px;
    border-radius: var(--radius-sm);
    font-size: 13px;
  }
  .size-row input:focus {
    outline: none;
    border-color: var(--accent);
  }
  .times {
    color: var(--text-faint);
  }

  .size-presets,
  .zoom-row {
    display: flex;
    gap: 6px;
    margin-top: 8px;
  }
  .zoom-row {
    align-items: center;
  }
  .zoom-label {
    font-size: 12px;
    color: var(--text-dim);
    margin-right: 4px;
  }
  .size-presets button,
  .zoom-row button {
    flex: 1;
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text-dim);
    padding: 6px 4px;
    border-radius: var(--radius-sm);
    font-size: 12px;
  }
  .size-presets button:hover,
  .zoom-row button:hover {
    color: var(--text);
  }
  .size-presets button.active,
  .zoom-row button.active {
    background: var(--accent-bg);
    border-color: var(--accent);
    color: var(--accent);
  }

  .export-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }
  button.primary {
    flex: 1;
    background: var(--accent);
    border: none;
    color: #ffffff;
    font-weight: 600;
    padding: 9px;
    border-radius: var(--radius-sm);
    font-size: 13px;
  }
  button.primary:hover {
    filter: brightness(1.08);
  }
  button.primary:disabled {
    opacity: 0.6;
    cursor: default;
  }

  button.ghost {
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text-dim);
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    font-size: 13px;
  }
  button.ghost:hover {
    color: var(--text);
    border-color: var(--border-light);
  }
  button.ghost.danger:hover {
    color: var(--danger);
    border-color: var(--danger);
  }
  button.ghost.wide {
    flex: 1;
  }

  .code-preview {
    margin: 12px 0 0;
    padding: 10px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-family: var(--mono);
    font-size: 11px;
    color: var(--text-dim);
    max-height: 180px;
    overflow: auto;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--panel-3);
    border: 1px solid var(--border-light);
    color: var(--text);
    padding: 10px 18px;
    border-radius: var(--radius);
    font-size: 13px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
    z-index: 100;
  }
</style>
