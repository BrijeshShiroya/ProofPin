jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);
jest.mock('react-native-localize', () =>
  require('react-native-localize/mock/jest'),
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('react-native-permissions', () =>
  require('react-native-permissions/mock'),
);

jest.mock('react-native-vision-camera', () => {
  const { View } = require('react-native');
  return {
    Camera: View,
    CommonResolutions: { QHD_4_3: {}, UHD_4_3: {} },
    useCameraDevice: () => ({
      hasFlash: true,
      minZoom: 0.6,
      maxZoom: 10,
      zoomLensSwitchFactors: [],
      physicalDevices: [],
    }),
    useCameraPermission: () => ({ hasPermission: true }),
    usePhotoOutput: () => ({ capturePhoto: jest.fn() }),
  };
});
jest.mock('react-native-nitro-geolocation', () => ({
  setConfiguration: jest.fn(),
  reverseGeocode: jest.fn(async () => []),
  useWatchPosition: () => ({ position: null, error: null, isWatching: true }),
}));
jest.mock('@shopify/react-native-skia', () => ({
  useFonts: () => null,
  Skia: {},
  ImageFormat: { JPEG: 3 },
  PaintStyle: { Fill: 0, Stroke: 1 },
}));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  exists: jest.fn(async () => false),
  mkdir: jest.fn(async () => {}),
  readDir: jest.fn(async () => []),
  unlink: jest.fn(async () => {}),
  writeFile: jest.fn(async () => {}),
}));
jest.mock('@react-native-camera-roll/camera-roll', () => ({
  CameraRoll: { saveAsset: jest.fn(async () => ({})) },
}));
jest.mock('react-native-share', () => ({ open: jest.fn(async () => ({})) }));
