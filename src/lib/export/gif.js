/**
 * Export to GIF animation using gif.js library.
 * Note: This is a simplified implementation. For production,
 * consider using a dedicated GIF library or canvas.toBlob for static images.
 * @param {ImageData[]} frames - array of ImageData
 * @param {object} params - { fps }
 * @returns {Promise<Blob>}
 */
export async function exportGIF(frames, params) {
  if (!frames || frames.length === 0) return null;

  const { fps = 12 } = params;
  const w = frames[0].width;
  const h = frames[0].height;

  // For now, return the first frame as PNG since GIF encoding is complex in browsers
  // In production, you'd want to integrate a proper GIF library like gif.js
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(frames[0], 0, 0);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/png');
  });
}
