import piexif from 'piexifjs';
import type { TFunction } from 'i18next';
import type { CameraDevice } from 'react-native-vision-camera';

import { addExif } from '../src/camera/exif';
import { buildStamp, formatTimestamp } from '../src/camera/stamp';
import { toLiveAddress } from '../src/camera/useLiveLocation';
import { zoomLevels } from '../src/camera/zoom';
import i18n from '../src/i18n';
import {
  DEFAULT_CAMERA_SETTINGS,
  type CameraSettings,
} from '../src/settings/cameraSettings';

/** A 2×2 red JPEG. */
const TINY_JPEG =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDi6KKK+ZP3E//Z';

const t = i18n.getFixedT('en') as TFunction;
const coords = {
  latitude: 23.054673,
  longitude: 72.689651,
  accuracy: 3,
  altitude: 52,
};
const address = {
  place: 'Kathwada, Gujarat, India',
  full: 'C, Odhav, Kathwada, Gujarat 382430, India',
};
// Monday 14 December 2026, 17:58 local time.
const date = new Date(2026, 11, 14, 17, 58);

function stamp(overrides: Partial<CameraSettings> = {}) {
  return buildStamp({
    coords,
    address,
    date,
    language: 'en',
    settings: { ...DEFAULT_CAMERA_SETTINGS, ...overrides },
    t,
  });
}

describe('stamp', () => {
  test('formats time like the design, in 12h and 24h', () => {
    expect(formatTimestamp(date, 'en', '12h')).toMatch(
      /^Monday 14\/12\/2026 05:58 PM GMT [+-]\d\d:\d\d$/,
    );
    expect(formatTimestamp(date, 'en', '24h')).toContain('17:58');
  });

  test('classic template lists every enabled field', () => {
    expect(stamp().lines.map(line => line.text)).toEqual([
      address.place,
      address.full,
      'Lat 23.054673° Long 72.689651°',
      formatTimestamp(date, 'en', '12h'),
      'Note : Captured by Proof Pin',
    ]);
  });

  test('disabled fields are left out of the stamp', () => {
    const lines = stamp({
      stampFields: {
        address: false,
        coordinates: true,
        datetime: false,
        note: false,
      },
    }).lines.map(line => line.text);
    expect(lines).toEqual(['Lat 23.054673° Long 72.689651°']);
  });

  test('compact and minimal templates condense the content', () => {
    expect(stamp({ template: 'compact' }).lines).toHaveLength(1);
    expect(stamp({ template: 'minimal' }).lines.map(line => line.text)).toEqual(
      ['Lat 23.054673° Long 72.689651°', formatTimestamp(date, 'en', '12h')],
    );
  });
});

test('builds a short place name without repeated parts', () => {
  expect(
    toLiveAddress({
      city: 'Ahmedabad',
      district: 'Kathwada',
      region: 'Gujarat',
      country: 'India',
      formattedAddress: address.full,
    }),
  ).toEqual(address);
  expect(
    toLiveAddress({ city: 'Delhi', region: 'Delhi', country: 'India' }).place,
  ).toBe('Delhi, India');
});

describe('zoom levels', () => {
  const device = (props: Partial<CameraDevice>) =>
    ({
      minZoom: 1,
      maxZoom: 10,
      zoomLensSwitchFactors: [],
      physicalDevices: [],
      ...props,
    } as unknown as CameraDevice);

  test('Android-style ratios expose the ultra-wide below 1x', () => {
    expect(zoomLevels(device({ minZoom: 0.6 }))).toEqual([
      { label: '0.6x', zoom: 0.6 },
      { label: '1x', zoom: 1 },
      { label: '2x', zoom: 2 },
    ]);
  });

  test('iOS multi-lens devices treat the first lens switch as 1x', () => {
    const ultraWide = { type: 'ultra-wide-angle' } as CameraDevice;
    expect(
      zoomLevels(
        device({
          minZoom: 1,
          zoomLensSwitchFactors: [2, 6],
          physicalDevices: [ultraWide],
        }),
      ),
    ).toEqual([
      { label: '0.5x', zoom: 1 },
      { label: '1x', zoom: 2 },
      { label: '2x', zoom: 4 },
    ]);
  });

  test('single-lens cameras only offer the zooms they support', () => {
    expect(zoomLevels(device({ maxZoom: 1 }))).toEqual([
      { label: '1x', zoom: 1 },
    ]);
  });
});

test('writes GPS position and capture time into EXIF', () => {
  const exif = piexif.load(
    `data:image/jpeg;base64,${addExif(TINY_JPEG, coords, date)}`,
  );
  const gps = exif.GPS ?? {};
  expect(gps[piexif.GPSIFD.GPSLatitudeRef]).toBe('N');
  expect(gps[piexif.GPSIFD.GPSLongitudeRef]).toBe('E');
  expect(
    piexif.GPSHelper.dmsRationalToDeg(gps[piexif.GPSIFD.GPSLatitude], 'N'),
  ).toBeCloseTo(coords.latitude, 5);
  expect(
    piexif.GPSHelper.dmsRationalToDeg(gps[piexif.GPSIFD.GPSLongitude], 'E'),
  ).toBeCloseTo(coords.longitude, 5);
  expect(exif.Exif?.[piexif.ExifIFD.DateTimeOriginal]).toBe(
    '2026:12:14 17:58:00',
  );
});
