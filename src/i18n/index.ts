import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { AppState } from 'react-native';
import * as RNLocalize from 'react-native-localize';

import en from './locales/en.json';
import hi from './locales/hi.json';

export const resources = {
  en: { translation: en },
  hi: { translation: hi },
} as const;

export type LanguageCode = keyof typeof resources;

/** 'system' follows the device language; anything else is an explicit user choice. */
export type LanguagePreference = LanguageCode | 'system';

export const FALLBACK_LANGUAGE: LanguageCode = 'en';

export type LanguageInfo = {
  code: LanguageCode;
  /** Shown in the language's own script so users can always find their language. */
  nativeName: string;
  englishName: string;
  /** Short mark shown in the language's badge. */
  badge: string;
  /** Regional languages are listed under the "Indian Languages" group. */
  group: 'global' | 'indian';
};

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    badge: 'EN',
    group: 'global',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    badge: 'हि',
    group: 'indian',
  },
];

export function getLanguageInfo(code: string): LanguageInfo {
  return (
    SUPPORTED_LANGUAGES.find(lang => lang.code === code) ??
    SUPPORTED_LANGUAGES[0]
  );
}

const STORAGE_KEY = 'proofpin.language';

let preference: LanguagePreference = 'system';

export function getDeviceLanguage(): LanguageCode {
  const tag = RNLocalize.findBestLanguageTag(
    Object.keys(resources),
  )?.languageTag;
  return isLanguageCode(tag) ? tag : FALLBACK_LANGUAGE;
}

function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === 'string' && value in resources;
}

function resolveLanguage(pref: LanguagePreference): LanguageCode {
  return pref === 'system' ? getDeviceLanguage() : pref;
}

function isLanguagePreference(value: unknown): value is LanguagePreference {
  return value === 'system' || isLanguageCode(value);
}

i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: FALLBACK_LANGUAGE,
  interpolation: { escapeValue: false },
});

export function getLanguagePreference(): LanguagePreference {
  return preference;
}

export async function setLanguagePreference(
  pref: LanguagePreference,
): Promise<void> {
  preference = pref;
  await i18n.changeLanguage(resolveLanguage(pref));
  await AsyncStorage.setItem(STORAGE_KEY, pref);
}

/** Applies the saved preference (if any) and keeps 'system' in sync with device changes. */
export async function initLanguage(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (isLanguagePreference(saved)) {
      preference = saved;
    }
  } catch {
    // Storage is unavailable; keep following the device language.
  }
  await i18n.changeLanguage(resolveLanguage(preference));
}

AppState.addEventListener('change', state => {
  if (state === 'active' && preference === 'system') {
    const deviceLanguage = getDeviceLanguage();
    if (deviceLanguage !== i18n.language) {
      i18n.changeLanguage(deviceLanguage);
    }
  }
});

export default i18n;
