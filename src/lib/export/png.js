/**
 * Export to PNG.
 * @param {ImageData} imageData
 * @param {object} params
 * @returns {Promise<Blob>}
 */
export async function exportPNG(imageData, params) {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(imageData, 0, 0);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/png');
  });
}
