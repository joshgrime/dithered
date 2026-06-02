export const skyDay = {
  name: 'Sky - Day',
  description: 'Bright daytime sky',
  layers: [
    {
      id: 'sky-gradient',
      type: 'gradient',
      enabled: true,
      opacity: 1,
      params: {
        type: 'linear',
        angle: 90,
        stops: [
          { position: 0, value: 0.2 },
          { position: 1, value: 0.9 },
        ],
      },
    },
  ],
  algorithm: 'floyd-steinberg',
  palette: 'pico8',
};

export const skySunset = {
  name: 'Sky - Sunset',
  description: 'Warm sunset sky',
  layers: [
    {
      id: 'sky-gradient',
      type: 'gradient',
      enabled: true,
      opacity: 1,
      params: {
        type: 'linear',
        angle: 90,
        stops: [
          { position: 0, value: 0.1 },
          { position: 0.5, value: 0.4 },
          { position: 1, value: 0.8 },
        ],
      },
    },
  ],
  algorithm: 'floyd-steinberg',
  palette: 'gameboy',
};

export const skyNight = {
  name: 'Sky - Night',
  description: 'Dark night sky',
  layers: [
    {
      id: 'sky-gradient',
      type: 'gradient',
      enabled: true,
      opacity: 1,
      params: {
        type: 'linear',
        angle: 90,
        stops: [
          { position: 0, value: 0.05 },
          { position: 1, value: 0.2 },
        ],
      },
    },
  ],
  algorithm: 'bayer4',
  palette: 'cga',
};
