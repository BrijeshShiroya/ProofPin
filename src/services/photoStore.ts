import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import {
  DocumentDirectoryPath,
  exists,
  mkdir,
  readDir,
  unlink,
  writeFile,
} from '@dr.pogodin/react-native-fs';
import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';

export type StoredPhoto = {
  path: string;
  uri: string;
  name: string;
  createdAt: number;
};

export const PHOTO_DIR = `${DocumentDirectoryPath}/photos`;
export const GALLERY_ALBUM = 'ProofPin';

const listeners = new Set<() => void>();

function notifyChanged() {
  listeners.forEach(listener => listener());
}

const pad = (value: number) => String(value).padStart(2, '0');

function fileName(date: Date): string {
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(
    date.getDate(),
  )}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `ProofPin_${stamp}_${date.getMilliseconds()}.jpg`;
}

export function toFileUri(path: string): string {
  return path.startsWith('file://') ? path : `file://${path}`;
}

/** Writes a base64 JPEG into the app's private photo folder and returns its path. */
export async function savePhotoToApp(
  base64Jpeg: string,
  date: Date,
): Promise<string> {
  if (!(await exists(PHOTO_DIR))) {
    await mkdir(PHOTO_DIR);
  }
  const path = `${PHOTO_DIR}/${fileName(date)}`;
  await writeFile(path, base64Jpeg, 'base64');
  notifyChanged();
  return path;
}

async function ensureLegacyStoragePermission(): Promise<boolean> {
  // Android 10+ saves through MediaStore and needs no permission.
  if (Platform.OS !== 'android' || Number(Platform.Version) >= 29) {
    return true;
  }
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

/** Copies a saved photo into the phone's gallery, in the "ProofPin" album. */
export async function savePhotoToGallery(path: string): Promise<void> {
  if (!(await ensureLegacyStoragePermission())) {
    throw new Error('Storage permission denied');
  }
  await CameraRoll.saveAsset(toFileUri(path), {
    type: 'photo',
    album: GALLERY_ALBUM,
  });
}

export async function listPhotos(): Promise<StoredPhoto[]> {
  if (!(await exists(PHOTO_DIR))) {
    return [];
  }
  const entries = await readDir(PHOTO_DIR);
  return entries
    .filter(entry => entry.isFile() && entry.name.endsWith('.jpg'))
    .map(entry => ({
      path: entry.path,
      uri: toFileUri(entry.path),
      name: entry.name,
      createdAt: entry.mtime?.getTime() ?? 0,
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function deletePhoto(path: string): Promise<void> {
  await unlink(path);
  notifyChanged();
}

/** Lists the app's photos, newest first, and refreshes when one is added or deleted. */
export function usePhotos(): StoredPhoto[] | null {
  const [photos, setPhotos] = useState<StoredPhoto[] | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      listPhotos()
        .then(result => active && setPhotos(result))
        .catch(() => active && setPhotos([]));
    };
    refresh();
    listeners.add(refresh);
    return () => {
      active = false;
      listeners.delete(refresh);
    };
  }, []);

  return photos;
}
