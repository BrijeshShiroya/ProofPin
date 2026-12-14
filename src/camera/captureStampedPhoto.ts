import type { SkTypefaceFontProvider } from '@shopify/react-native-skia';
import type { CameraPhotoOutput, FlashMode } from 'react-native-vision-camera';

import type { PhotoQuality } from '../settings/cameraSettings';
import { savePhotoToApp, savePhotoToGallery } from '../services/photoStore';
import { burnStamp } from './burnStamp';
import { addExif } from './exif';
import type { StampModel } from './stamp';
import type { LiveCoordinates } from './useLiveLocation';

export const JPEG_QUALITY: Record<PhotoQuality, number> = {
  balanced: 85,
  high: 95,
};

type CaptureInput = {
  photoOutput: CameraPhotoOutput;
  flashMode: FlashMode;
  shutterSound: boolean;
  quality: PhotoQuality;
  stamp: StampModel;
  coords: LiveCoordinates | null;
  date: Date;
  fonts: SkTypefaceFontProvider;
};

export type CaptureResult = {
  path: string;
  /** Set when the photo was kept in the app but couldn't be copied to the gallery. */
  galleryError: Error | null;
};

export async function captureStampedPhoto({
  photoOutput,
  flashMode,
  shutterSound,
  quality,
  stamp,
  coords,
  date,
  fonts,
}: CaptureInput): Promise<CaptureResult> {
  const photo = await photoOutput.capturePhoto(
    { flashMode, enableShutterSound: shutterSound },
    {},
  );
  let encoded: Uint8Array;
  try {
    // Converting to an Image applies the capture orientation and mirroring,
    // so the stamp is drawn onto upright pixels.
    const image = await photo.toImageAsync();
    const data = await image.toEncodedImageDataAsync('jpg', 100);
    encoded = new Uint8Array(data.buffer);
    image.dispose();
  } finally {
    photo.dispose();
  }

  const stamped = burnStamp(encoded, stamp, fonts, JPEG_QUALITY[quality]);
  const withExif = addExif(stamped, coords, date);
  const path = await savePhotoToApp(withExif, date);

  let galleryError: Error | null = null;
  try {
    await savePhotoToGallery(path);
  } catch (error) {
    galleryError = error instanceof Error ? error : new Error(String(error));
  }
  return { path, galleryError };
}
