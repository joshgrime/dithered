export let paramsState = $state({
  algorithm: 'bayer4',
  layers: [
    {
      id: 'layer-0',
      type: 'fill',
      enabled: true,
      opacity: 1,
      params: {
        value: 0.5, // gray value 0-1
        shape: 'full',
        mask: { shape: 'full', transparent: false, colorIndex: 0 },
      },
    },
  ],
  blendMode: 'replace',
});