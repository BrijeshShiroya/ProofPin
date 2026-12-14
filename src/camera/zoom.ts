import type { CameraDevice } from 'react-native-vision-camera';

export type ZoomLevel = {
  /** Label relative to the main lens, e.g. "0.6x", "1x", "2x". */
  label: string;
  /** Raw zoom factor passed to the camera. */
  zoom: number;
};

const formatFactor = (factor: number) =>
  `${Number.isInteger(factor) ? factor : factor.toFixed(1)}x`;

/**
 * Raw zoom factor that corresponds to the main lens ("1x").
 * Android reports zoom ratios relative to the main lens (ultra-wide < 1),
 * while iOS multi-lens devices start at 1 on the ultra-wide and switch to
 * the main lens at the first lens-switch factor.
 */
export function neutralZoom(device: CameraDevice): number {
  if (device.minZoom < 1) {
    return 1;
  }
  const hasUltraWide = device.physicalDevices.some(
    physical => physical.type === 'ultra-wide-angle',
  );
  return hasUltraWide && device.zoomLensSwitchFactors.length > 0
    ? device.zoomLensSwitchFactors[0]
    : 1;
}

/** Zoom presets offered by the device: ultra-wide (if available), 1x, and 2x (if supported). */
export function zoomLevels(device: CameraDevice): ZoomLevel[] {
  const neutral = neutralZoom(device);
  const levels: ZoomLevel[] = [];
  const widest = device.minZoom / neutral;
  if (widest < 0.95) {
    levels.push({
      label: formatFactor(Math.round(widest * 10) / 10),
      zoom: device.minZoom,
    });
  }
  levels.push({ label: '1x', zoom: neutral });
  if (device.maxZoom >= neutral * 2) {
    levels.push({ label: '2x', zoom: neutral * 2 });
  }
  return levels;
}
