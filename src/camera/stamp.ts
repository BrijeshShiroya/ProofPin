import type { TFunction } from 'i18next';

import type { CameraSettings, StampTemplate } from '../settings/cameraSettings';
import type { LiveAddress, LiveCoordinates } from './useLiveLocation';

export type StampLineVariant = 'title' | 'body' | 'mono' | 'monoMuted';

export type StampLine = {
  text: string;
  variant: StampLineVariant;
};

export type StampModel = {
  template: StampTemplate;
  lines: StampLine[];
  watermark: string;
};

const pad = (value: number) => String(value).padStart(2, '0');

function formatUtcOffset(date: Date): string {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  return `GMT ${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function formatWeekday(date: Date, language: string): string {
  try {
    return new Intl.DateTimeFormat(language, { weekday: 'long' }).format(date);
  } catch {
    return [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ][date.getDay()];
  }
}

/** Formats like the design: "Monday 14/12/2026 05:58 PM GMT +05:30". */
export function formatTimestamp(
  date: Date,
  language: string,
  timeFormat: CameraSettings['timeFormat'],
): string {
  const day = `${pad(date.getDate())}/${pad(
    date.getMonth() + 1,
  )}/${date.getFullYear()}`;
  const hours = date.getHours();
  const time =
    timeFormat === '24h'
      ? `${pad(hours)}:${pad(date.getMinutes())}`
      : `${pad(hours % 12 || 12)}:${pad(date.getMinutes())} ${
          hours < 12 ? 'AM' : 'PM'
        }`;
  return `${formatWeekday(date, language)} ${day} ${time} ${formatUtcOffset(
    date,
  )}`;
}

export function formatCoordinate(value: number): string {
  return value.toFixed(6);
}

type BuildStampInput = {
  coords: LiveCoordinates | null;
  address: LiveAddress | null;
  date: Date;
  language: string;
  settings: CameraSettings;
  t: TFunction;
};

export function buildStamp({
  coords,
  address,
  date,
  language,
  settings,
  t,
}: BuildStampInput): StampModel {
  const { stampFields, template, timeFormat } = settings;
  const timestamp = stampFields.datetime
    ? formatTimestamp(date, language, timeFormat)
    : null;
  const coordinates =
    stampFields.coordinates && coords
      ? t('camera.latLong', {
          lat: formatCoordinate(coords.latitude),
          long: formatCoordinate(coords.longitude),
        })
      : null;
  const place = stampFields.address ? address?.place ?? null : null;
  const fullAddress = stampFields.address ? address?.full ?? null : null;
  const note = stampFields.note
    ? t('camera.notePrefix', { note: t('camera.defaultNote') })
    : null;

  const lines: StampLine[] = [];
  const push = (text: string | null, variant: StampLineVariant) => {
    if (text) {
      lines.push({ text, variant });
    }
  };

  switch (template) {
    case 'classic':
      push(place, 'title');
      push(fullAddress, 'body');
      push(coordinates, 'mono');
      push(timestamp, 'monoMuted');
      push(note, 'body');
      break;
    case 'compact':
      push(
        [place, coordinates, timestamp].filter(Boolean).join('  •  ') || null,
        'mono',
      );
      break;
    case 'minimal':
      push(coordinates, 'mono');
      push(timestamp, 'mono');
      break;
  }

  return { template, lines, watermark: t('camera.watermark') };
}
