/**
 * Export to tileable PNG (3x3 tiled).
 * @param {ImageData} imageData
 * @param {object} params
 * @returns {Promise<Blob>}
 */
export async function exportTileablePNG(imageData, params) {
  const w = imageData.width;
  const h = imageData.height;

  const canvas = document.createElement('canvas');
  canvas.width = w * 3;
  canvas.height = h * 3;
  const ctx = canvas.getContext('2d');

  // Create temporary canvas for the single tile
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = w;
  tileCanvas.height = h;
  const tileCtx = tileCanvas.getContext('2d');
  tileCtx.putImageData(imageData, 0, 0);

  // Draw 3x3 grid
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      ctx.drawImage(tileCanvas, x * w, y * h);
    }
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/png');
  });
}
