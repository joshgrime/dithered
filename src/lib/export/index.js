import { exportPNG } from './png.js';
import { exportTileablePNG } from './tileable-png.js';
import { exportSpritesheet } from './spritesheet.js';
import { exportGIF } from './gif.js';
import { exportGLSL } from './glsl.js';
import { exportGodot } from './godot.js';
import { exportUnity } from './unity.js';
import { exportLove2D } from './love2d.js';
import { exportPygame } from './pygame.js';
import { exportCSS } from './css.js';
import { exportJSON } from './json-params.js';

/**
 * Export in the specified format.
 * @param {string} format
 * @param {ImageData|ImageData[]} imageData
 * @param {object} params
 * @param {number[]} palette
 * @returns {Promise<{blob?: Blob, text?: string, filename: string, mimeType: string}>}
 */
export async function exportAs(format, imageData, params, palette, paletteState, animationState) {
  let blob, text, filename, mimeType;

  if (format === 'png') {
    blob = await exportPNG(imageData, params);
    filename = 'texture.png';
    mimeType = 'image/png';
  } else if (format === 'tileable-png') {
    blob = await exportTileablePNG(imageData, params);
    filename = 'texture-tileable.png';
    mimeType = 'image/png';
  } else if (format === 'spritesheet') {
    blob = await exportSpritesheet(Array.isArray(imageData) ? imageData : [imageData], params);
    filename = 'spritesheet.png';
    mimeType = 'image/png';
  } else if (format === 'gif') {
    blob = await exportGIF(Array.isArray(imageData) ? imageData : [imageData], params);
    filename = 'texture.gif';
    mimeType = 'image/gif';
  } else if (format === 'glsl') {
    text = exportGLSL(imageData, params, palette);
    filename = 'texture.glsl';
    mimeType = 'text/plain';
  } else if (format === 'godot') {
    text = exportGodot(params, palette);
    filename = 'texture.gdshader';
    mimeType = 'text/plain';
  } else if (format === 'unity') {
    text = exportUnity(imageData, params, palette);
    filename = 'DitheredTexture.cs';
    mimeType = 'text/plain';
  } else if (format === 'love2d') {
    text = exportLove2D(imageData, params);
    filename = 'texture.lua';
    mimeType = 'text/plain';
  } else if (format === 'pygame') {
    text = exportPygame(imageData, params);
    filename = 'texture.py';
    mimeType = 'text/plain';
  } else if (format === 'css') {
    text = await exportCSS(imageData, params);
    filename = 'texture.css';
    mimeType = 'text/css';
  } else if (format === 'json') {
    text = exportJSON(params, paletteState, animationState);
    filename = 'texture.json';
    mimeType = 'application/json';
  }

  return { blob, text, filename, mimeType };
}

export const EXPORT_FORMATS = [
  { id: 'png', label: 'PNG' },
  { id: 'tileable-png', label: 'Tileable PNG' },
  { id: 'spritesheet', label: 'Spritesheet' },
  { id: 'gif', label: 'GIF' },
  { id: 'glsl', label: 'GLSL' },
  { id: 'godot', label: 'Godot Shader' },
  { id: 'unity', label: 'Unity C#' },
  { id: 'love2d', label: 'Love2D Lua' },
  { id: 'pygame', label: 'Pygame Python' },
  { id: 'css', label: 'CSS' },
  { id: 'json', label: 'JSON' },
];
