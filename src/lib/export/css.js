/**
 * Export to CSS with data URI.
 * @param {ImageData} imageData
 * @param {object} params
 * @returns {string}
 */
export async function exportCSS(imageData, params) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(imageData, 0, 0);

    canvas.toBlob((blob) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataURI = e.target.result;
        const css = `.dithered-texture {
  width: ${imageData.width}px;
  height: ${imageData.height}px;
  background-image: url('${dataURI}');
  background-size: contain;
  background-repeat: no-repeat;
  image-rendering: pixelated;
}

.dithered-tiled {
  background-image: url('${dataURI}');
  background-repeat: repeat;
  image-rendering: pixelated;
}`;
        resolve(css);
      };
      reader.readAsDataURL(blob);
    }, 'image/png');
  });
}
