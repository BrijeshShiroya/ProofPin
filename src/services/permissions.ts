import { Platform } from 'react-native';
import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type AppPermission = 'camera' | 'location';

export type PermissionStatuses = Record<AppPermission, PermissionStatus>;

export const APP_PERMISSIONS: AppPermission[] = ['camera', 'location'];

const NATIVE_PERMISSIONS: Record<AppPermission, Permission> = {
  camera: Platform.select({
    ios: PERMISSIONS.IOS.CAMERA,
    default: PERMISSIONS.ANDROID.CAMERA,
  }),
  location: Platform.select({
    ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
    default: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
  }),
};

export function isGranted(status: PermissionStatus): boolean {
  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
}

export function allGranted(statuses: PermissionStatuses): boolean {
  return APP_PERMISSIONS.every(permission => isGranted(statuses[permission]));
}

export async function checkPermissions(): Promise<PermissionStatuses> {
  const [camera, location] = await Promise.all(
    APP_PERMISSIONS.map(permission => check(NATIVE_PERMISSIONS[permission])),
  );
  return { camera, location };
}

/**
 * Requests a permission, or opens the system settings when the user has
 * permanently denied it (the OS will no longer show a prompt).
 */
export async function requestPermission(
  permission: AppPermission,
): Promise<PermissionStatus> {
  const native = NATIVE_PERMISSIONS[permission];
  const current = await check(native);
  if (isGranted(current) || current === RESULTS.UNAVAILABLE) {
    return current;
  }
  if (current === RESULTS.BLOCKED) {
    await openSettings();
    return current;
  }
  return request(native);
}

/** Requests every missing permission one after another, as the OS shows one prompt at a time. */
export async function requestAllPermissions(): Promise<PermissionStatuses> {
  const statuses = await checkPermissions();
  const blocked: AppPermission[] = [];

  for (const permission of APP_PERMISSIONS) {
    const status = statuses[permission];
    if (status === RESULTS.DENIED) {
      statuses[permission] = await request(NATIVE_PERMISSIONS[permission]);
    } else if (status === RESULTS.BLOCKED) {
      blocked.push(permission);
    }
  }

  if (blocked.length > 0) {
    await openSettings();
  }
  return statuses;
}
