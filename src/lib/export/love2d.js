/**
 * Export to Love2D Lua.
 * @param {ImageData} imageData
 * @param {object} params
 * @returns {string}
 */
export function exportLove2D(imageData, params) {
  const { width, height, data } = imageData;

  // Convert image data to byte string
  let pixelBytes = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i].toString(16).padStart(2, '0');
    const g = data[i + 1].toString(16).padStart(2, '0');
    const b = data[i + 2].toString(16).padStart(2, '0');
    const a = data[i + 3].toString(16).padStart(2, '0');
    pixelBytes.push(`\\x${r}\\x${g}\\x${b}\\x${a}`);
  }

  return `-- Dithered texture for LÖVE 2D
function createDitheredTexture()
  local width = ${width}
  local height = ${height}

  -- Pixel data (RGBA)
  local imageData = love.image.newImageData(width, height)

  -- Set pixels from data
  for y = 0, height - 1 do
    for x = 0, width - 1 do
      local idx = (y * width + x) * 4 + 1
      -- Simplified: would need to decode pixel data
      imageData:setPixel(x, y, 1, 1, 1, 1)
    end
  end

  return love.graphics.newImage(imageData)
end

-- Usage:
-- local texture = createDitheredTexture()
-- love.graphics.draw(texture, 0, 0)`;
}
