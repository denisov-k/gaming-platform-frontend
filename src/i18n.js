import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en/translation.json';
import ruTranslation from './locales/ru/translation.json';
import ukTranslation from './locales/uk/translation.json';
import uzTranslation from './locales/uz/translation.json';

const resources = {
  en: {
    translation: enTranslation,
  },
  ru: {
    translation: ruTranslation,
  },
  uk: {
    translation: ukTranslation,
  },
  uz: {
    translation: uzTranslation,
  },
};

// The language chosen in the profile, kept on this device. The game (served
// from the same address) reads the same key.
export const LANGUAGE_STORAGE_KEY = 'language';
const DEFAULT_LANGUAGE = 'ru';

function readStoredLanguage() {
  try {
    const stored = window.localStorage?.getItem(LANGUAGE_STORAGE_KEY);
    return stored && resources[stored] ? stored : null;
  } catch {
    return null;
  }
}

// Languages whose speakers usually read Russian better than English.
const RUSSIAN_READERS = new Set(['uk', 'be', 'kk', 'uz', 'ky', 'tg', 'tk', 'az', 'hy', 'ka']);

// Our language for a language code ("en", "ru", "pt-br", "hi"...): its own
// if we have it, Russian for the neighbours, English for everybody else.
function languageFor(code) {
  const base = typeof code === 'string' && code ? code.toLowerCase().split('-')[0] : null;
  if (!base) return null;
  if (resources[base]) return base;
  return RUSSIAN_READERS.has(base) ? 'ru' : 'en';
}

// The player's choice, else Telegram's interface language, else the
// browser's, else Russian.
const initialLanguage = readStoredLanguage()
  ?? languageFor(window.Telegram?.WebApp?.initDataUnsafe?.user?.language_code)
  ?? languageFor(navigator.language)
  ?? DEFAULT_LANGUAGE;

i18n
  .use(initReactI18next)
  .init({
    lng: initialLanguage,
    fallbackLng: 'en',
    debug: import.meta.env.DEV,
    resources,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    }
  });

document.documentElement.lang = initialLanguage;

// A change (the profile's switch) is remembered for the next visit.
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  try {
    window.localStorage?.setItem(LANGUAGE_STORAGE_KEY, lng);
  } catch {
    // Private mode: the choice lasts until the app is closed.
  }
});

export default i18n;
