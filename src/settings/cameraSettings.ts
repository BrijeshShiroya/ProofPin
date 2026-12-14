import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type StampTemplate = 'classic' | 'compact' | 'minimal';
export type StampField = 'address' | 'coordinates' | 'datetime' | 'note';
export type PhotoQuality = 'balanced' | 'high';
export type TimeFormat = '12h' | '24h';

export type CameraSettings = {
  stampFields: Record<StampField, boolean>;
  template: StampTemplate;
  /** Hides the "new" badge on the Template button once the picker has been opened. */
  templateSeen: boolean;
  /** Only honoured on Android; iOS always plays the shutter sound. */
  shutterSound: boolean;
  quality: PhotoQuality;
  timeFormat: TimeFormat;
};

export const DEFAULT_CAMERA_SETTINGS: CameraSettings = {
  stampFields: { address: true, coordinates: true, datetime: true, note: true },
  template: 'classic',
  templateSeen: false,
  shutterSound: true,
  quality: 'balanced',
  timeFormat: '12h',
};

const STORAGE_KEY = 'proofpin.cameraSettings';

let current: CameraSettings = DEFAULT_CAMERA_SETTINGS;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(listener => listener());
}

function merge(saved: Partial<CameraSettings>): CameraSettings {
  return {
    ...DEFAULT_CAMERA_SETTINGS,
    ...saved,
    stampFields: {
      ...DEFAULT_CAMERA_SETTINGS.stampFields,
      ...saved.stampFields,
    },
  };
}

export async function loadCameraSettings(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    current = raw ? merge(JSON.parse(raw)) : DEFAULT_CAMERA_SETTINGS;
  } catch {
    current = DEFAULT_CAMERA_SETTINGS;
  }
  emit();
}

export function getCameraSettings(): CameraSettings {
  return current;
}

export function updateCameraSettings(
  update: (settings: CameraSettings) => CameraSettings,
): void {
  current = update(current);
  emit();
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current)).catch(() => {
    // Keep the in-memory value; it is written again on the next change.
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCameraSettings(): CameraSettings {
  return useSyncExternalStore(subscribe, getCameraSettings);
}
