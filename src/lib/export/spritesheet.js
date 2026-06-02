/**
 * Export to spritesheet PNG (all frames in a row).
 * @param {ImageData[]} frames - array of ImageData, one per frame
 * @param {object} params
 * @returns {Promise<Blob>}
 */
export async function exportSpritesheet(frames, params) {
  if (!frames || frames.length === 0) return null;

  const w = frames[0].width;
  const h = frames[0].height;

  const canvas = document.createElement('canvas');
  canvas.width = w * frames.length;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Create temporary canvas for each frame
  const frameCanvas = document.createElement('canvas');
  frameCanvas.width = w;
  frameCanvas.height = h;
  const frameCtx = frameCanvas.getContext('2d');

  for (let i = 0; i < frames.length; i++) {
    frameCtx.putImageData(frames[i], 0, 0);
    ctx.drawImage(frameCanvas, i * w, 0);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/png');
  });
}
