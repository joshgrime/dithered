/**
 * Export to Unity C#.
 * @param {ImageData} imageData
 * @param {object} params
 * @param {number[]} palette
 * @returns {string}
 */
export function exportUnity(imageData, params, palette) {
  const { width, height, data } = imageData;

  // Create pixel data as hex string
  let pixelData = [];
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    const r = data[idx].toString(16).padStart(2, '0');
    const g = data[idx + 1].toString(16).padStart(2, '0');
    const b = data[idx + 2].toString(16).padStart(2, '0');
    pixelData.push(`0x${r}${g}${b}ff`);
  }

  return `using UnityEngine;

public class DitheredTexture : MonoBehaviour {
  public Texture2D GenerateTexture() {
    int width = ${width};
    int height = ${height};
    Texture2D texture = new Texture2D(width, height, TextureFormat.RGBA32, false);

    Color[] pixels = new Color[width * height];
    uint[] pixelData = new uint[] {
      ${pixelData.slice(0, Math.min(1000, pixelData.length)).join(', ')}${pixelData.length > 1000 ? ', /* ... more pixels ... */' : ''}
    };

    for (int i = 0; i < pixels.Length && i < pixelData.Length; i++) {
      uint data = pixelData[i];
      float r = ((data >> 24) & 0xFF) / 255f;
      float g = ((data >> 16) & 0xFF) / 255f;
      float b = ((data >> 8) & 0xFF) / 255f;
      float a = (data & 0xFF) / 255f;
      pixels[i] = new Color(r, g, b, a);
    }

    texture.SetPixels(pixels);
    texture.Apply();
    return texture;
  }
}`;
}
