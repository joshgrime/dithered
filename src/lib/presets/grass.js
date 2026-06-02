export const grassLush = {
  name: 'Grass - Lush',
  description: 'Rich green grass',
  layers: [
    {
      id: 'grass-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 1.5,
        octaves: 3,
        persistence: 0.4,
        seed: 700,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'floyd-steinberg',
  palette: 'gameboy',
};

export const grassWild = {
  name: 'Grass - Wild',
  description: 'Wild, unkempt grass',
  layers: [
    {
      id: 'grass-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 1,
        octaves: 2,
        persistence: 0.5,
        seed: 800,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'stucki',
  palette: 'pico8',
};

export const grassDry = {
  name: 'Grass - Dry',
  description: 'Dry, sparse grass',
  layers: [
    {
      id: 'grass-pattern',
      type: 'pattern',
      enabled: true,
      opacity: 1,
      params: {
        type: 'dots',
        size: 4,
        value0: 0.3,
        value1: 0.5,
      },
    },
  ],
  algorithm: 'bayer8',
  palette: 'c64',
};
