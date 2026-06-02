# Dithered Gallery

Share your dithered textures with the community!

## How to Submit

1. **Create your texture** in Dithered
2. **Click "Submit to Gallery"** (in export panel)
3. **Fork this repository** on GitHub
4. **Add your JSON file** to `gallery/submissions/` with a descriptive name
5. **Open a Pull Request**

The CI will automatically render a preview of your texture and post it as a comment on your PR.

## File Format

Each submission is a JSON file (`.json`) with this structure:

```json
{
  "version": 1,
  "timestamp": "2026-06-01T00:00:00Z",
  "name": "Sky - Sunset",
  "author": "yourname",
  "description": "A warm sunset sky gradient",
  "tags": ["sky", "gradient", "beginner"],
  "canvas": {
    "width": 128,
    "height": 128
  },
  "palette": {
    "activeId": "gameboy",
    "customColors": []
  },
  "params": {
    "algorithm": "floyd-steinberg",
    "layers": [
      {
        "id": "layer-0",
        "type": "gradient",
        "enabled": true,
        "opacity": 1,
        "params": {
          "type": "linear",
          "angle": 90,
          "stops": [
            { "position": 0, "value": 0.2 },
            { "position": 1, "value": 0.9 }
          ]
        }
      }
    ]
  }
}
```

## Naming Convention

Use descriptive filenames in kebab-case:
- Good: `sky-sunset.json`, `grass-lush.json`, `stone-brick.json`
- Avoid: `texture.json`, `my-thing.json`

## Tips

- Keep file size small (< 50 KB)
- Use meaningful names and descriptions
- Tag your submissions for easy discovery
- Check that it looks good at multiple zoom levels

Happy dithering! 🎨
