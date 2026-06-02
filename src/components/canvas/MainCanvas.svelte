<script>
  let { job = null, zoom = 4, showGrid = false, onRender = () => {} } = $props();

  let canvas;
  let ctx;
  let worker;
  let ready = $state(false);
  let currentJobId = 0;
  let postTimer;

  const w = $derived(job?.width ?? 128);
  const h = $derived(job?.height ?? 128);

  // Worker lifecycle — runs once (no reactive deps read synchronously here)
  $effect(() => {
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    worker = new Worker(new URL('../../lib/worker/render.worker.js', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event) => {
      const { jobId, imageData, error } = event.data;
      if (jobId !== currentJobId) return;
      if (error) {
        console.error('Render error:', error);
        onRender(null, error);
        return;
      }
      ctx.putImageData(imageData, 0, 0);
      onRender(imageData, null);
    };
    ready = true;
    return () => {
      worker?.terminate();
      ready = false;
    };
  });

  // Post job to worker whenever it changes (debounced)
  $effect(() => {
    const j = job;
    if (!ready || !j) return;
    clearTimeout(postTimer);
    postTimer = setTimeout(() => post(j), 16);
  });

  function post(j) {
    if (!worker || !j) return;
    currentJobId += 1;
    const palette =
      j.palette instanceof Uint32Array
        ? j.palette
        : new Uint32Array((j.palette || []).map((c) => 0xff000000 | c));
    worker.postMessage({
      jobId: currentJobId,
      width: j.width,
      height: j.height,
      layers: j.layers,
      algorithm: j.algorithm,
      palette,
    });
  }
</script>

<div class="stage">
  <div class="frame" class:grid={showGrid}>
    <canvas
      bind:this={canvas}
      width={w}
      height={h}
      style="width: {w * zoom}px; height: {h * zoom}px;"
    ></canvas>
  </div>
</div>

<style>
  .stage {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: auto;
    padding: 32px;
    /* checkerboard backdrop */
    background-color: #0b0c10;
    background-image:
      linear-gradient(45deg, #14161c 25%, transparent 25%),
      linear-gradient(-45deg, #14161c 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #14161c 75%),
      linear-gradient(-45deg, transparent 75%, #14161c 75%);
    background-size: 24px 24px;
    background-position:
      0 0,
      0 12px,
      12px -12px,
      -12px 0;
  }

  .frame {
    box-shadow:
      0 0 0 1px var(--border),
      0 20px 60px rgba(0, 0, 0, 0.5);
    border-radius: 2px;
    line-height: 0;
  }

  canvas {
    display: block;
    image-rendering: pixelated;
    border-radius: 2px;
  }

  .frame.grid canvas {
    outline: 1px solid rgba(99, 102, 241, 0.3);
  }
</style>
