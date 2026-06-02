<script>
  let {
    label = '',
    value = $bindable(0),
    min = 0,
    max = 1,
    step = 0.01,
  } = $props();
</script>

<div class="slider-row">
  <span class="label">{label}</span>
  <input type="range" {min} {max} {step} bind:value />
  <input type="number" {min} {max} {step} bind:value class="num" />
</div>

<style>
  .slider-row {
    display: grid;
    grid-template-columns: 70px 1fr 56px;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .label {
    font-size: 12px;
    color: var(--text-dim);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  input[type='range'] {
    width: 100%;
    accent-color: var(--accent);
  }

  .num {
    width: 100%;
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 4px 6px;
    border-radius: var(--radius-sm);
    font-size: 12px;
  }

  .num:focus {
    outline: none;
    border-color: var(--accent);
  }
</style>
