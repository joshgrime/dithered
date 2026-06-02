<script>
  import SliderRow from './SliderRow.svelte';
  import SelectRow from './SelectRow.svelte';
  import LayerMaskControls from './LayerMaskControls.svelte';
  import { getColors } from '../../stores/palette.svelte.js';
  import { MASK_SHAPES } from '../../lib/mask.js';
  import { DITHER_OPTIONS } from '../../lib/dithering/index.js';

  let { layer } = $props();

  const colors = $derived(getColors());

  const lum = (c) => {
    const r = (c >> 16) & 0xff;
    const g = (c >> 8) & 0xff;
    const b = c & 0xff;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);

  // Which palette swatch the current fill value maps to (nearest luminance)
  const nearestIndex = $derived.by(() => {
    if (layer.type !== 'fill') return -1;
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < colors.length; i++) {
      const d = Math.abs(layer.params.value - lum(colors[i]));
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  });

  function addStop() {
    layer.params.stops = [...(layer.params.stops || []), { position: 0.5, value: 0.5 }];
  }

  function removeStop(i) {
    layer.params.stops = layer.params.stops.filter((_, idx) => idx !== i);
  }
</script>

<div class="editor">
  {#if layer.type === 'fill'}
    <SliderRow label="Value" bind:value={layer.params.value} min={0} max={1} step={0.01} />
    <div class="palette-pick">
      <span class="pick-label">From palette</span>
      <div class="swatches">
        {#each colors as c, idx}
          <button
            class="sw"
            class:active={nearestIndex === idx}
            style="background: {hex(c)}"
            title={hex(c)}
            aria-label={hex(c)}
            onclick={() => (layer.params.value = lum(c))}
          ></button>
        {/each}
      </div>
    </div>
    <LayerMaskControls {layer} />
  {:else if layer.type === 'gradient'}
    <SelectRow
      label="Type"
      bind:value={layer.params.type}
      options={[
        { value: 'linear', label: 'Linear' },
        { value: 'radial', label: 'Radial' },
        { value: 'angular', label: 'Angular' },
      ]}
    />
    {#if layer.params.type === 'linear'}
      <SliderRow label="Angle" bind:value={layer.params.angle} min={0} max={360} step={1} />
    {/if}
    <div class="sub">
      <div class="sub-head">
        <span>Colour stops</span>
        <button class="mini" onclick={addStop}>+ Add</button>
      </div>
      {#each layer.params.stops || [] as stop, i (i)}
        <div class="stop">
          <SliderRow label="Position" bind:value={stop.position} min={0} max={1} step={0.01} />
          <SliderRow label="Value" bind:value={stop.value} min={0} max={1} step={0.01} />
          {#if (layer.params.stops || []).length > 2}
            <button class="mini danger" onclick={() => removeStop(i)}>Remove</button>
          {/if}
        </div>
      {/each}
    </div>
    <LayerMaskControls {layer} />
  {:else if layer.type === 'noise'}
    <SelectRow label="Dithering" bind:value={layer.params.algorithm} options={DITHER_OPTIONS} />
    <SliderRow label="Scale" bind:value={layer.params.scale} min={0.2} max={6} step={0.1} />
    <SliderRow label="Octaves" bind:value={layer.params.octaves} min={1} max={8} step={1} />
    <SliderRow label="Detail" bind:value={layer.params.persistence} min={0} max={1} step={0.05} />
    <SliderRow label="Seed" bind:value={layer.params.seed} min={0} max={9999} step={1} />
    <LayerMaskControls {layer} />
  {:else if layer.type === 'pattern'}
    <SelectRow
      label="Pattern"
      bind:value={layer.params.type}
      options={[
        { value: 'checkerboard', label: 'Checkerboard' },
        { value: 'stripes-h', label: 'Stripes (H)' },
        { value: 'stripes-v', label: 'Stripes (V)' },
        { value: 'dots', label: 'Dots' },
      ]}
    />
    <SliderRow label="Size" bind:value={layer.params.size} min={2} max={64} step={1} />
    <SliderRow label="Value 0" bind:value={layer.params.value0} min={0} max={1} step={0.01} />
    <SliderRow label="Value 1" bind:value={layer.params.value1} min={0} max={1} step={0.01} />
    <LayerMaskControls {layer} />
  {:else if layer.type === 'mask'}
    <SelectRow label="Shape" bind:value={layer.params.shape} options={MASK_SHAPES} />
    <label class="check">
      <input type="checkbox" bind:checked={layer.params.transparent} />
      <span>Transparent</span>
      <span class="hint">punches through layers beneath</span>
    </label>
    <div class="palette-pick" class:ghost={layer.params.transparent}>
      <span class="pick-label">Colour</span>
      <div class="swatches">
        {#each colors as c, idx}
          <button
            class="sw"
            class:active={layer.params.colorIndex === idx}
            style="background: {hex(c)}"
            title={hex(c)}
            aria-label={hex(c)}
            disabled={layer.params.transparent}
            onclick={() => (layer.params.colorIndex = idx)}
          ></button>
        {/each}
      </div>
    </div>
  {/if}

  {#if layer.type !== 'fill' || true}
    <SliderRow label="Opacity" bind:value={layer.opacity} min={0} max={1} step={0.05} />
  {/if}
</div>

<style>
  .editor {
    padding: 10px 12px;
    background: var(--panel-2);
    border-radius: var(--radius-sm);
    margin-top: 6px;
  }

  .sub {
    margin: 8px 0;
    padding: 8px;
    background: var(--panel);
    border-radius: var(--radius-sm);
  }

  .sub-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-faint);
  }

  .stop {
    padding: 8px;
    background: var(--panel-2);
    border-radius: var(--radius-sm);
    margin-bottom: 6px;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 4px 0 10px;
    font-size: 13px;
    color: var(--text);
    cursor: pointer;
  }
  .check input {
    accent-color: var(--accent);
    cursor: pointer;
  }
  .check .hint {
    font-size: 11px;
    color: var(--text-faint);
  }

  .palette-pick {
    margin-top: 6px;
    transition: opacity 0.15s;
  }
  .palette-pick.ghost {
    opacity: 0.35;
    pointer-events: none;
  }
  .pick-label {
    display: block;
    font-size: 11px;
    color: var(--text-faint);
    margin-bottom: 6px;
  }
  .palette-pick .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .palette-pick .sw {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    padding: 0;
    cursor: pointer;
  }
  .palette-pick .sw:hover {
    transform: scale(1.12);
  }
  .palette-pick .sw.active {
    border: 2px solid var(--accent);
    box-shadow: 0 0 0 2px var(--bg);
  }

  .mini {
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text-dim);
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 11px;
  }
  .mini:hover {
    color: var(--text);
    border-color: var(--border-light);
  }
  .mini.danger:hover {
    color: var(--danger);
    border-color: var(--danger);
  }
</style>
