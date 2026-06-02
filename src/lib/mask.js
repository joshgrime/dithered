/**
 * Mask shapes + application. Environment-agnostic (no DOM).
 *
 * A mask layer paints a flat palette colour into a shape region, or — when
 * `transparent` is set — punches transparency through everything beneath it.
 * Masks are applied AFTER dithering, directly on the RGBA buffer, in stack
 * order (so a higher mask paints over a lower one).
 */

const CROSS_T = 0.2; // cross arm half-thickness (fraction of the canvas)
const BARS_THICK = 8; // number of stripes across (thick bars)
const BARS_THIN = 24; // number of stripes across (thin bars)

/**
 * Test whether pixel (x, y) is inside the given shape.
 * @param {string} shape
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @returns {boolean}
 */
export function inShape(shape, x, y, w, h) {
  const nx = w > 1 ? x / (w - 1) : 0.5; // 0..1
  const ny = h > 1 ? y / (h - 1) : 0.5;
  const cx = nx - 0.5; // -0.5..0.5
  const cy = ny - 0.5;

  switch (shape) {
    case 'circle':
      return Math.hypot(cx, cy) <= 0.5;
    case 'circle-inv':
      return Math.hypot(cx, cy) > 0.5;
    case 'diamond':
      return Math.abs(cx) + Math.abs(cy) <= 0.5;
    case 'diamond-inv':
      return Math.abs(cx) + Math.abs(cy) > 0.5;
    case 'triangle': // pointing up
      return Math.abs(nx - 0.5) <= 0.5 * ny;
    case 'triangle-inv': // pointing down
      return Math.abs(nx - 0.5) <= 0.5 * (1 - ny);
    case 'corner-tl':
      return nx + ny <= 1;
    case 'corner-tr':
      return ny <= nx;
    case 'corner-bl':
      return nx <= ny;
    case 'corner-br':
      return nx + ny >= 1;
    case 'cross':
      return Math.abs(cx) <= CROSS_T || Math.abs(cy) <= CROSS_T;
    case 'cross-inv':
      return !(Math.abs(cx) <= CROSS_T || Math.abs(cy) <= CROSS_T);

    // Edge bands — left/right test nx, top/bottom test ny
    case 'half-left':
      return nx <= 0.5;
    case 'half-right':
      return nx >= 0.5;
    case 'half-top':
      return ny <= 0.5;
    case 'half-bottom':
      return ny >= 0.5;
    case 'quarter-left':
      return nx <= 0.25;
    case 'quarter-right':
      return nx >= 0.75;
    case 'quarter-top':
      return ny <= 0.25;
    case 'quarter-bottom':
      return ny >= 0.75;
    case 'eighth-left':
      return nx <= 0.125;
    case 'eighth-right':
      return nx >= 0.875;
    case 'eighth-top':
      return ny <= 0.125;
    case 'eighth-bottom':
      return ny >= 0.875;

    // Half diamond — one half of the diamond (a triangle)
    case 'half-diamond-left':
      return Math.abs(cx) + Math.abs(cy) <= 0.5 && cx <= 0;
    case 'half-diamond-right':
      return Math.abs(cx) + Math.abs(cy) <= 0.5 && cx >= 0;
    case 'half-diamond-top':
      return Math.abs(cx) + Math.abs(cy) <= 0.5 && cy <= 0;
    case 'half-diamond-bottom':
      return Math.abs(cx) + Math.abs(cy) <= 0.5 && cy >= 0;

    // Half inverted diamond — one half of the diamond's outside region
    case 'half-diamond-inv-left':
      return Math.abs(cx) + Math.abs(cy) > 0.5 && cx <= 0;
    case 'half-diamond-inv-right':
      return Math.abs(cx) + Math.abs(cy) > 0.5 && cx >= 0;
    case 'half-diamond-inv-top':
      return Math.abs(cx) + Math.abs(cy) > 0.5 && cy <= 0;
    case 'half-diamond-inv-bottom':
      return Math.abs(cx) + Math.abs(cy) > 0.5 && cy >= 0;

    // Semicircle — one half of the circle
    case 'semicircle-left':
      return Math.hypot(cx, cy) <= 0.5 && cx <= 0;
    case 'semicircle-right':
      return Math.hypot(cx, cy) <= 0.5 && cx >= 0;
    case 'semicircle-top':
      return Math.hypot(cx, cy) <= 0.5 && cy <= 0;
    case 'semicircle-bottom':
      return Math.hypot(cx, cy) <= 0.5 && cy >= 0;

    // Repeating bars — horizontal bars vary by ny, vertical by nx
    case 'bars-h-thick':
      return Math.floor(ny * BARS_THICK) % 2 === 0;
    case 'bars-h-thin':
      return Math.floor(ny * BARS_THIN) % 2 === 0;
    case 'bars-v-thick':
      return Math.floor(nx * BARS_THICK) % 2 === 0;
    case 'bars-v-thin':
      return Math.floor(nx * BARS_THIN) % 2 === 0;

    default:
      return false;
  }
}

/**
 * Apply a mask layer onto an ImageData buffer.
 * @param {ImageData} imageData
 * @param {object} params - { shape, colorIndex, transparent }
 * @param {number} opacity - layer opacity 0..1 (mask strength)
 * @param {number} w
 * @param {number} h
 * @param {Uint32Array} palette - ARGB colours
 */
export function applyMask(imageData, params, opacity, w, h, palette) {
  const { shape = 'circle', colorIndex = 0, transparent = false } = params;
  const op = opacity == null ? 1 : opacity;
  const data = imageData.data;

  const color = palette[Math.min(colorIndex, palette.length - 1)] ?? palette[0] ?? 0xff000000;
  const cr = (color >> 16) & 0xff;
  const cg = (color >> 8) & 0xff;
  const cb = color & 0xff;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inShape(shape, x, y, w, h)) continue;
      const i = (y * w + x) * 4;

      if (transparent) {
        // Punch transparency through everything beneath (op = strength).
        data[i + 3] = Math.round(data[i + 3] * (1 - op));
      } else {
        // Composite an opaque flat colour over the existing pixel (src alpha = op).
        const sa = op;
        const da = data[i + 3] / 255;
        const outA = sa + da * (1 - sa);
        if (outA <= 0) {
          data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
          continue;
        }
        data[i] = Math.round((cr * sa + data[i] * da * (1 - sa)) / outA);
        data[i + 1] = Math.round((cg * sa + data[i + 1] * da * (1 - sa)) / outA);
        data[i + 2] = Math.round((cb * sa + data[i + 2] * da * (1 - sa)) / outA);
        data[i + 3] = Math.round(outA * 255);
      }
    }
  }
}

/**
 * Clip an RGBA buffer to a shape: pixels outside the shape become transparent.
 * Used as a layer's silhouette ("Shape").
 * @param {ImageData} imageData
 * @param {string} shape
 * @param {number} w
 * @param {number} h
 */
export function clipToShape(imageData, shape, w, h) {
  const data = imageData.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inShape(shape, x, y, w, h)) {
        data[(y * w + x) * 4 + 3] = 0;
      }
    }
  }
}

export const MASK_SHAPES = [
  { value: 'circle', label: 'Circle' },
  { value: 'circle-inv', label: 'Inverted Circle' },
  { value: 'diamond', label: 'Diamond' },
  { value: 'diamond-inv', label: 'Inverted Diamond' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'triangle-inv', label: 'Inverted Triangle' },
  { value: 'corner-tl', label: 'Corner ◤ (top-left)' },
  { value: 'corner-tr', label: 'Corner ◥ (top-right)' },
  { value: 'corner-bl', label: 'Corner ◣ (bottom-left)' },
  { value: 'corner-br', label: 'Corner ◢ (bottom-right)' },
  { value: 'cross', label: 'Cross' },
  { value: 'cross-inv', label: 'Inverted Cross' },
  { value: 'half-left', label: 'Half — Left' },
  { value: 'half-right', label: 'Half — Right' },
  { value: 'half-top', label: 'Half — Top' },
  { value: 'half-bottom', label: 'Half — Bottom' },
  { value: 'quarter-left', label: 'Quarter — Left' },
  { value: 'quarter-right', label: 'Quarter — Right' },
  { value: 'quarter-top', label: 'Quarter — Top' },
  { value: 'quarter-bottom', label: 'Quarter — Bottom' },
  { value: 'eighth-left', label: 'Eighth — Left' },
  { value: 'eighth-right', label: 'Eighth — Right' },
  { value: 'eighth-top', label: 'Eighth — Top' },
  { value: 'eighth-bottom', label: 'Eighth — Bottom' },
  { value: 'half-diamond-left', label: 'Half Diamond — Left' },
  { value: 'half-diamond-right', label: 'Half Diamond — Right' },
  { value: 'half-diamond-top', label: 'Half Diamond — Top' },
  { value: 'half-diamond-bottom', label: 'Half Diamond — Bottom' },
  { value: 'half-diamond-inv-left', label: 'Half Inverted Diamond — Left' },
  { value: 'half-diamond-inv-right', label: 'Half Inverted Diamond — Right' },
  { value: 'half-diamond-inv-top', label: 'Half Inverted Diamond — Top' },
  { value: 'half-diamond-inv-bottom', label: 'Half Inverted Diamond — Bottom' },
  { value: 'semicircle-left', label: 'Semicircle — Left' },
  { value: 'semicircle-right', label: 'Semicircle — Right' },
  { value: 'semicircle-top', label: 'Semicircle — Top' },
  { value: 'semicircle-bottom', label: 'Semicircle — Bottom' },
  { value: 'bars-h-thick', label: 'Bars — Horizontal Thick' },
  { value: 'bars-h-thin', label: 'Bars — Horizontal Thin' },
  { value: 'bars-v-thick', label: 'Bars — Vertical Thick' },
  { value: 'bars-v-thin', label: 'Bars — Vertical Thin' },
];

// Shape options including a 'None' entry — used for the per-layer Shape and Mask.
export const FILL_SHAPES = [{ value: 'full', label: 'None' }, ...MASK_SHAPES];
