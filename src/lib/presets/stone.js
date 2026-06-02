export const stoneBrick = {
  name: 'Stone - Brick',
  description: 'Brick wall texture',
  layers: [
    {
      id: 'stone-pattern',
      type: 'pattern',
      enabled: true,
      opacity: 1,
      params: {
        type: 'checkerboard',
        size: 8,
        value0: 0.4,
        value1: 0.6,
      },
    },
  ],
  algorithm: 'bayer4',
  palette: 'c64',
};

export const stoneCobble = {
  name: 'Stone - Cobble',
  description: 'Cobblestone surface',
  layers: [
    {
      id: 'stone-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 2.5,
        octaves: 3,
        persistence: 0.6,
        seed: 900,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'floyd-steinberg',
  palette: 'cga',
};

export const stoneRough = {
  name: 'Stone - Rough',
  description: 'Rough stone texture',
  layers: [
    {
      id: 'stone-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 1.5,
        octaves: 4,
        persistence: 0.5,
        seed: 1000,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'atkinson',
  palette: 'nes',
};
