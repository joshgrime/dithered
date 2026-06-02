import { getGenerator } from '../generators/index.js';
import { getDitherer } from '../dithering/index.js';
import { makeImageData } from '../dithering/utils.js';
import { applyMask, clipToShape } from '../mask.js';

/**
 * Main rendering pipeline. Environment-agnostic (no self, document, window).
 * Used by both Web Worker and Node.js CI script.
 *
 * Layers are composited bottom-to-top in true z-order:
 *   - A field layer (fill/gradient/noise/pattern) is generated, dithered to its
 *     own opaque RGBA buffer, then composited (source-over) onto the accumulator
 *     using the layer's opacity.
 *   - A mask layer is applied directly to the accumulator, so it only affects
 *     the layers beneath it. Layers added above a mask composite over its result.
 *
 * @param {object} job - RenderJob
 * @returns {ImageData}
 */
export function runPipeline(job) {
  const { width, height, layers = [], algorithm, palette } = job;

  // Global ditherer — the fallback for layers without their own method.
  const globalDitherer = getDitherer(algorithm) || getDitherer('bayer4');

  // Accumulator starts fully transparent (alpha 0).
  const out = makeImageData(width, height);

  for (const layer of layers) {
    if (!layer.enabled) continue;

    if (layer.type === 'mask') {
      // Masks only affect what has been composited so far (the layers beneath).
      applyMask(out, layer.params, layer.opacity ?? 1, width, height, palette);
      continue;
    }

    const generator = getGenerator(layer.type);
    if (!generator) continue;

    const field = generator(layer.params, width, height);
    if (!(field instanceof Float32Array) || field.length !== width * height) {
      continue;
    }

    // Per-layer dithering (noise layers carry their own); fall back to global.
    const ditherer = getDitherer(layer.params?.algorithm) || globalDitherer;
    const layerImage = ditherer(field, width, height, palette); // opaque RGBA

    // Per-layer mask overlay (colour fill or transparency punch), scoped to
    // this layer only — applied before the shape clip so it stays within it.
    const mask = layer.params?.mask;
    if (mask && mask.shape && mask.shape !== 'full') {
      applyMask(layerImage, mask, 1, width, height, palette);
    }

    // Per-layer shape clip — the layer's silhouette (transparent outside).
    const shape = layer.params?.shape;
    if (shape && shape !== 'full') {
      clipToShape(layerImage, shape, width, height);
    }

    compositeOver(out, layerImage, layer.opacity ?? 1);
  }

  return out;
}

/**
 * Source-over composite `src` onto `dst` (in place), scaling src alpha by opacity.
 * @param {ImageData} dst - accumulator
 * @param {ImageData} src - layer to composite on top
 * @param {number} opacity - 0..1
 */
function compositeOver(dst, src, opacity) {
  const d = dst.data;
  const s = src.data;
  for (let i = 0; i < d.length; i += 4) {
    const sa = (s[i + 3] / 255) * opacity;
    if (sa <= 0) continue;
    const da = d[i + 3] / 255;
    const outA = sa + da * (1 - sa);
    if (outA <= 0) {
      d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0;
      continue;
    }
    d[i] = (s[i] * sa + d[i] * da * (1 - sa)) / outA;
    d[i + 1] = (s[i + 1] * sa + d[i + 1] * da * (1 - sa)) / outA;
    d[i + 2] = (s[i + 2] * sa + d[i + 2] * da * (1 - sa)) / outA;
    d[i + 3] = outA * 255;
  }
}
