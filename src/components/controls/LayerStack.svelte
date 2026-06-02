<script>
  import { paramsState } from '../../stores/params.svelte.js';
  import LayerEditor from './LayerEditor.svelte';

  let selected = $state(0);
  let dragIndex = $state(-1);
  let overIndex = $state(-1);

  // Display front-to-back (top layer first) while keeping the real array index
  // so reorder/select/remove all operate on the true render order.
  const displayLayers = $derived(
    paramsState.layers.map((layer, i) => ({ layer, i })).reverse()
  );

  let layerCounter = 0;

  const newMask = () => ({ shape: 'full', transparent: false, colorIndex: 0 });

  function defaultParams(type) {
    switch (type) {
      case 'fill':
        return { value: 0.5, shape: 'full', mask: newMask() };
      case 'gradient':
        return {
          type: 'linear',
          angle: 90,
          stops: [
            { position: 0, value: 0.15 },
            { position: 1, value: 0.85 },
          ],
          shape: 'full',
          mask: newMask(),
        };
      case 'noise':
        return {
          scale: 2,
          octaves: 4,
          persistence: 0.5,
          seed: 42,
          shape: 'full',
          mask: newMask(),
          algorithm: paramsState.algorithm, // default to current global method
        };
      case 'pattern':
        return {
          type: 'checkerboard',
          size: 8,
          value0: 0.2,
          value1: 0.8,
          shape: 'full',
          mask: newMask(),
        };
      case 'mask':
        return { shape: 'circle', colorIndex: 0, transparent: false };
      default:
        return {};
    }
  }

  function addLayer(type) {
    const layer = {
      id: `layer-${Date.now()}-${layerCounter++}`,
      type,
      enabled: true,
      opacity: 1,
      params: defaultParams(type),
    };
    paramsState.layers = [...paramsState.layers, layer];
    selected = paramsState.layers.length - 1;
  }

  function removeLayer(i) {
    paramsState.layers = paramsState.layers.filter((_, idx) => idx !== i);
    if (selected >= paramsState.layers.length) {
      selected = Math.max(0, paramsState.layers.length - 1);
    }
  }

  function handleDrop(target) {
    if (dragIndex === -1 || dragIndex === target) {
      dragIndex = -1;
      overIndex = -1;
      return;
    }
    const next = [...paramsState.layers];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(target, 0, moved);
    paramsState.layers = next;
    selected = target;
    dragIndex = -1;
    overIndex = -1;
  }

  const ICONS = {
    fill: '▦',
    gradient: '◧',
    noise: '࿔',
    pattern: '▤',
    blend: '◑',
    mask: '◍',
  };
</script>

<div class="layer-stack">
  <div class="add-row">
    <button onclick={() => addLayer('fill')}>+ Fill</button>
    <button onclick={() => addLayer('gradient')}>+ Gradient</button>
    <button onclick={() => addLayer('noise')}>+ Noise</button>
    <button onclick={() => addLayer('pattern')}>+ Pattern</button>
    <button onclick={() => addLayer('mask')}>+ Mask</button>
  </div>

  <div class="layers">
    {#each displayLayers as { layer, i } (layer.id)}
      <div
        class="layer"
        class:selected={selected === i}
        class:over={overIndex === i}
        class:dragging={dragIndex === i}
        draggable="true"
        role="button"
        tabindex="0"
        onclick={() => (selected = i)}
        onkeydown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selected = i;
          }
        }}
        ondragstart={() => (dragIndex = i)}
        ondragover={(e) => {
          e.preventDefault();
          overIndex = i;
        }}
        ondragleave={() => {
          if (overIndex === i) overIndex = -1;
        }}
        ondrop={(e) => {
          e.preventDefault();
          handleDrop(i);
        }}
        ondragend={() => {
          dragIndex = -1;
          overIndex = -1;
        }}
      >
        <span class="grip">⠿</span>
        <span class="icon">{ICONS[layer.type] || '▦'}</span>
        <button
          class="vis"
          class:off={!layer.enabled}
          title={layer.enabled ? 'Hide layer' : 'Show layer'}
          onclick={(e) => {
            e.stopPropagation();
            layer.enabled = !layer.enabled;
          }}
        >
          {layer.enabled ? '●' : '○'}
        </button>
        <span class="name">{layer.type}</span>
        {#if paramsState.layers.length > 1}
          {#if i === paramsState.layers.length - 1}
            <span class="depth top">top</span>
          {:else if i === 0}
            <span class="depth bottom">bottom</span>
          {/if}
        {/if}
        <button
          class="remove"
          title="Remove layer"
          onclick={(e) => {
            e.stopPropagation();
            removeLayer(i);
          }}>×</button
        >
      </div>
    {/each}
  </div>

  {#if paramsState.layers[selected]}
    <LayerEditor layer={paramsState.layers[selected]} />
  {/if}
</div>

<style>
  .add-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin-bottom: 10px;
  }

  .add-row button {
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text-dim);
    padding: 7px;
    border-radius: var(--radius-sm);
    font-size: 12px;
  }
  .add-row button:hover {
    color: var(--accent);
    border-color: var(--accent);
  }

  .layers {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .layer {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    background: var(--panel-2);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 13px;
    user-select: none;
  }
  .layer:hover {
    background: var(--panel-3);
  }
  .layer.selected {
    border-color: var(--accent);
    background: var(--accent-bg);
  }
  .layer.over {
    border-color: var(--accent-2);
  }
  .layer.dragging {
    opacity: 0.4;
  }

  .grip {
    color: var(--text-faint);
    cursor: grab;
    font-size: 12px;
  }
  .icon {
    color: var(--text-dim);
  }
  .name {
    flex: 1;
    text-transform: capitalize;
  }

  .depth {
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 2px 5px;
    border-radius: 3px;
    line-height: 1;
  }
  .depth.top {
    color: var(--accent);
    background: var(--accent-bg);
  }
  .depth.bottom {
    color: var(--text-faint);
    background: var(--panel-3);
  }

  .vis {
    background: none;
    border: none;
    color: var(--accent);
    font-size: 11px;
    padding: 0;
  }
  .vis.off {
    color: var(--text-faint);
  }

  .remove {
    background: none;
    border: none;
    color: var(--text-faint);
    font-size: 18px;
    line-height: 1;
    padding: 0 2px;
  }
  .remove:hover {
    color: var(--danger);
  }
</style>
