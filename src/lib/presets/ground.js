export const groundDirt = {
  name: 'Ground - Dirt',
  description: 'Brown dirt soil',
  layers: [
    {
      id: 'ground-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 2,
        octaves: 3,
        persistence: 0.5,
        seed: 400,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'floyd-steinberg',
  palette: 'c64',
};

export const groundSand = {
  name: 'Ground - Sand',
  description: 'Sandy beach',
  layers: [
    {
      id: 'ground-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 1.5,
        octaves: 2,
        persistence: 0.3,
        seed: 500,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'bayer4',
  palette: 'pico8',
};

export const groundRocky = {
  name: 'Ground - Rocky',
  description: 'Rocky terrain',
  layers: [
    {
      id: 'ground-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 2,
        octaves: 4,
        persistence: 0.6,
        seed: 600,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'atkinson',
  palette: 'ega',
};
