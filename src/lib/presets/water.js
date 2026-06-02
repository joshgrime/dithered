export const waterOcean = {
  name: 'Water - Ocean',
  description: 'Deep ocean water',
  layers: [
    {
      id: 'water-gradient',
      type: 'gradient',
      enabled: true,
      opacity: 1,
      params: {
        type: 'linear',
        angle: 0,
        stops: [
          { position: 0, value: 0.3 },
          { position: 1, value: 0.6 },
        ],
      },
    },
  ],
  algorithm: 'sierra',
  palette: 'pico8',
};

export const waterLake = {
  name: 'Water - Lake',
  description: 'Calm lake surface',
  layers: [
    {
      id: 'water-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 2,
        octaves: 2,
        persistence: 0.4,
        seed: 300,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'bayer4',
  palette: 'cga',
};

export const waterRipples = {
  name: 'Water - Ripples',
  description: 'Water with ripples',
  layers: [
    {
      id: 'water-pattern',
      type: 'pattern',
      enabled: true,
      opacity: 1,
      params: {
        type: 'stripes-h',
        size: 2,
        value0: 0.4,
        value1: 0.6,
      },
    },
  ],
  algorithm: 'bayer8',
  palette: 'nes',
};
