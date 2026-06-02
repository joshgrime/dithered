<script>
  let { label = '', value = $bindable(''), options = [] } = $props();
</script>

<div class="select-row">
  <span class="label">{label}</span>
  <select bind:value>
    {#each options as opt}
      <option value={opt.value}>{opt.label}</option>
    {/each}
  </select>
</div>

<style>
  .select-row {
    display: grid;
    grid-template-columns: 70px 1fr;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .label {
    font-size: 12px;
    color: var(--text-dim);
  }

  select {
    width: 100%;
    background: var(--panel-3);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 5px 6px;
    border-radius: var(--radius-sm);
    font-size: 12px;
  }

  select:focus {
    outline: none;
    border-color: var(--accent);
  }
</style>
