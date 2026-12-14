import { useEffect, useRef, useState } from 'react';
import {
  reverseGeocode,
  useWatchPosition,
} from 'react-native-nitro-geolocation';

export type LiveCoordinates = {
  latitude: number;
  longitude: number;
  /** Horizontal accuracy radius in metres. */
  accuracy: number;
  altitude: number | null;
};

export type LiveAddress = {
  /** Short place name, e.g. "Kathwada, Gujarat, India". */
  place: string;
  /** Full postal address line. */
  full: string;
};

export type LiveLocation = {
  coords: LiveCoordinates | null;
  address: LiveAddress | null;
  error: string | null;
};

/** Re-run reverse geocoding only after moving this far, to avoid hammering the platform geocoder. */
const GEOCODE_DISTANCE_METERS = 30;

export function distanceMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(h));
}

type GeocodedAddress = Awaited<ReturnType<typeof reverseGeocode>>[number];

export function toLiveAddress(result: GeocodedAddress): LiveAddress {
  const placeParts = [
    result.district ?? result.city,
    result.region,
    result.country,
  ].filter((part, index, parts): part is string =>
    Boolean(part && parts.indexOf(part) === index),
  );
  const place = placeParts.join(', ');
  return {
    place,
    full:
      result.formattedAddress ??
      [result.street, result.city, result.region, result.postalCode]
        .filter(Boolean)
        .join(', '),
  };
}

export function useLiveLocation(enabled: boolean): LiveLocation {
  const { position, error } = useWatchPosition({
    enabled,
    accuracy: { android: 'high', ios: 'best' },
    distanceFilter: 3,
    interval: 2000,
    fastestInterval: 1000,
  });
  const [address, setAddress] = useState<LiveAddress | null>(null);
  const lastGeocoded = useRef<{ latitude: number; longitude: number } | null>(
    null,
  );
  const geocoding = useRef(false);

  const coords: LiveCoordinates | null = position
    ? {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        altitude: position.coords.altitude ?? null,
      }
    : null;

  const latitude = coords?.latitude;
  const longitude = coords?.longitude;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) {
      return;
    }
    const here = { latitude, longitude };
    const previous = lastGeocoded.current;
    if (
      geocoding.current ||
      (previous && distanceMeters(previous, here) < GEOCODE_DISTANCE_METERS)
    ) {
      return;
    }
    geocoding.current = true;
    reverseGeocode(here)
      .then(results => {
        lastGeocoded.current = here;
        if (results[0]) {
          setAddress(toLiveAddress(results[0]));
        }
      })
      .catch(() => {
        // Offline or geocoder unavailable: keep showing coordinates only.
      })
      .finally(() => {
        geocoding.current = false;
      });
  }, [latitude, longitude]);

  return { coords, address, error: error?.message ?? null };
}
