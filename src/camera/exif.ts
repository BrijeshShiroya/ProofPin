import piexif from 'piexifjs';

import type { LiveCoordinates } from './useLiveLocation';

const OFFSET_TIME_ORIGINAL = 0x9011;
const GPS_H_POSITIONING_ERROR = 0x001f;

// OffsetTimeOriginal (EXIF 2.31) is missing from piexifjs's tag table, and dump() rejects unknown tags.
piexif.TAGS.Exif[OFFSET_TIME_ORIGINAL] ??= {
  name: 'OffsetTimeOriginal',
  type: 'Ascii',
};

const pad = (value: number) => String(value).padStart(2, '0');

function exifDateTime(date: Date): string {
  return `${date.getFullYear()}:${pad(date.getMonth() + 1)}:${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`;
}

function offsetTime(date: Date): string {
  const offset = -date.getTimezoneOffset();
  const abs = Math.abs(offset);
  return `${offset >= 0 ? '+' : '-'}${pad(Math.floor(abs / 60))}:${pad(
    abs % 60,
  )}`;
}

function rational(value: number, precision = 100): [number, number] {
  return [Math.round(value * precision), precision];
}

/**
 * Adds capture time and GPS position to a base64 JPEG's EXIF metadata, so the
 * location survives even if the visible stamp is cropped out.
 */
export function addExif(
  base64Jpeg: string,
  coords: LiveCoordinates | null,
  date: Date,
): string {
  const gps: NonNullable<piexif.ExifDict['GPS']> = {};
  if (coords) {
    gps[piexif.GPSIFD.GPSVersionID] = [2, 3, 0, 0];
    gps[piexif.GPSIFD.GPSLatitudeRef] = coords.latitude >= 0 ? 'N' : 'S';
    gps[piexif.GPSIFD.GPSLatitude] = piexif.GPSHelper.degToDmsRational(
      Math.abs(coords.latitude),
    );
    gps[piexif.GPSIFD.GPSLongitudeRef] = coords.longitude >= 0 ? 'E' : 'W';
    gps[piexif.GPSIFD.GPSLongitude] = piexif.GPSHelper.degToDmsRational(
      Math.abs(coords.longitude),
    );
    gps[piexif.GPSIFD.GPSDateStamp] = `${date.getUTCFullYear()}:${pad(
      date.getUTCMonth() + 1,
    )}:${pad(date.getUTCDate())}`;
    gps[piexif.GPSIFD.GPSTimeStamp] = [
      [date.getUTCHours(), 1],
      [date.getUTCMinutes(), 1],
      [date.getUTCSeconds(), 1],
    ];
    // Horizontal accuracy in metres.
    gps[GPS_H_POSITIONING_ERROR] = rational(coords.accuracy);
    if (coords.altitude !== null) {
      gps[piexif.GPSIFD.GPSAltitudeRef] = coords.altitude >= 0 ? 0 : 1;
      gps[piexif.GPSIFD.GPSAltitude] = rational(Math.abs(coords.altitude));
    }
  }

  const exif: piexif.ExifDict = {
    '0th': {
      [piexif.ImageIFD.Software]: 'ProofPin',
      [piexif.ImageIFD.DateTime]: exifDateTime(date),
    },
    Exif: {
      [piexif.ExifIFD.DateTimeOriginal]: exifDateTime(date),
      [piexif.ExifIFD.DateTimeDigitized]: exifDateTime(date),
      [OFFSET_TIME_ORIGINAL]: offsetTime(date),
    },
    GPS: gps,
  };

  const dataUrl = piexif.insert(
    piexif.dump(exif),
    `data:image/jpeg;base64,${base64Jpeg}`,
  );
  return dataUrl.slice(dataUrl.indexOf(',') + 1);
}
