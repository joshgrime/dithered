<script>
  import SelectRow from './SelectRow.svelte';
  import { getColors } from '../../stores/palette.svelte.js';
  import { FILL_SHAPES } from '../../lib/mask.js';

  let { layer } = $props();

  const colors = $derived(getColors());
  const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);

  // Ensure the nested mask object exists (older saved layers may lack it).
  if (!layer.params.mask) {
    layer.params.mask = { shape: 'full', transparent: false, colorIndex: 0 };
  }
</script>

<SelectRow label="Shape" bind:value={layer.params.shape} options={FILL_SHAPES} />

<div class="sub">
  <div class="sub-head"><span>Mask (this layer)</span></div>
  <SelectRow label="Shape" bind:value={layer.params.mask.shape} options={FILL_SHAPES} />
  {#if layer.params.mask.shape && layer.params.mask.shape !== 'full'}
    <label class="check">
      <input type="checkbox" bind:checked={layer.params.mask.transparent} />
      <span>Transparent</span>
    </label>
    <div class="palette-pick" class:ghost={layer.params.mask.transparent}>
      <span class="pick-label">Colour</span>
      <div class="swatches">
        {#each colors as c, idx}
          <button
            class="sw"
            class:active={layer.params.mask.colorIndex === idx}
            style="background: {hex(c)}"
            title={hex(c)}
            aria-label={hex(c)}
            disabled={layer.params.mask.transparent}
            onclick={() => (layer.params.mask.colorIndex = idx)}
          ></button>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .sub {
    margin: 8px 0 0;
    padding: 8px;
    background: var(--panel);
    border-radius: var(--radius-sm);
  }
  .sub-head {
    margin-bottom: 8px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-faint);
  }
  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 4px 0 8px;
    font-size: 13px;
    color: var(--text);
    cursor: pointer;
  }
  .check input {
    accent-color: var(--accent);
    cursor: pointer;
  }
  .pick-label {
    display: block;
    font-size: 11px;
    color: var(--text-faint);
    margin-bottom: 6px;
  }
  .palette-pick {
    transition: opacity 0.15s;
  }
  .palette-pick.ghost {
    opacity: 0.35;
    pointer-events: none;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .sw {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    padding: 0;
    cursor: pointer;
  }
  .sw:hover {
    transform: scale(1.12);
  }
  .sw.active {
    border: 2px solid var(--accent);
    box-shadow: 0 0 0 2px var(--bg);
  }
</style>
