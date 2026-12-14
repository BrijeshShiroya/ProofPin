/**
 * Placeholder overlay data shown until live GPS, reverse geocoding, and the
 * camera are wired up (camera part 2).
 */
export type LocationStamp = {
  place: string;
  address: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  timestamp: string;
  note: string;
};

export const SAMPLE_LOCATION_STAMP: LocationStamp = {
  place: 'Kathwada, Gujarat, India',
  address: 'C, Odhav, Kathwada, Gujarat 382430, India',
  latitude: 23.054673,
  longitude: 72.689651,
  accuracyMeters: 3,
  timestamp: 'Monday 14/12/2026 05:58 PM GMT +05:30',
  note: 'Captured by Proof Pin',
};
