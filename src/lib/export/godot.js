/**
 * Export to Godot shader (.gdshader).
 * @param {object} params
 * @param {number[]} palette - RGB colours
 * @returns {string}
 */
export function exportGodot(params, palette) {
  const colourDefs = palette
    .map((c, i) => {
      const r = ((c >> 16) & 0xff) / 255.0;
      const g = ((c >> 8) & 0xff) / 255.0;
      const b = (c & 0xff) / 255.0;
      return `\tvec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)})`;
    })
    .join(',\n');

  return `shader_type canvas_item;

uniform vec3 palette[${palette.length}] = vec3[](
${colourDefs}
);

void fragment() {
  vec2 uv = UV;

  // Simple gradient mapping
  float value = uv.x;
  int idx = int(value * float(${palette.length - 1}));
  idx = clamp(idx, 0, ${palette.length - 1});

  COLOR = vec4(palette[idx], 1.0);
}
`;
}
