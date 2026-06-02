export const cloudsFluffy = {
  name: 'Clouds - Fluffy',
  description: 'Soft billowy clouds',
  layers: [
    {
      id: 'clouds-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 2,
        octaves: 3,
        persistence: 0.5,
        seed: 42,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'floyd-steinberg',
  palette: 'gameboy',
};

export const cloudsFlat = {
  name: 'Clouds - Flat',
  description: 'Flat pixel clouds',
  layers: [
    {
      id: 'clouds-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 1.5,
        octaves: 2,
        persistence: 0.3,
        seed: 123,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'bayer8',
  palette: 'cga',
};

export const cloudsWispy = {
  name: 'Clouds - Wispy',
  description: 'Thin wisps of cloud',
  layers: [
    {
      id: 'clouds-noise',
      type: 'noise',
      enabled: true,
      opacity: 1,
      params: {
        scale: 3,
        octaves: 4,
        persistence: 0.4,
        seed: 200,
        offsetX: 0,
        offsetY: 0,
      },
    },
  ],
  algorithm: 'atkinson',
  palette: 'pico8',
};
