/**
 * Export to Pygame (Python).
 * @param {ImageData} imageData
 * @param {object} params
 * @returns {string}
 */
export function exportPygame(imageData, params) {
  const { width, height, data } = imageData;

  // Create pixel array
  let pixels = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    pixels.push(`(${r}, ${g}, ${b}, ${a})`);
  }

  return `import pygame

def create_dithered_texture():
  width = ${width}
  height = ${height}

  # Create surface
  surface = pygame.Surface((width, height), pygame.SRCALPHA)

  # Pixel data
  pixels = [
    ${pixels.slice(0, Math.min(100, pixels.length)).join(', ')}${pixels.length > 100 ? ', # ... more pixels ...' : ''}
  ]

  # Set pixels
  for y in range(height):
    for x in range(width):
      idx = y * width + x
      if idx < len(pixels):
        surface.set_at((x, y), pixels[idx])

  return surface

# Usage:
# texture = create_dithered_texture()
# screen.blit(texture, (0, 0))`;
}
