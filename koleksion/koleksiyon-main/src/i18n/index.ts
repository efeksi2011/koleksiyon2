import tr from './tr.json';
import en from './en.json';

export type Language = 'tr' | 'en';
export const DEFAULT_LANGUAGE: Language = 'tr';
export const SUPPORTED_LANGUAGES: Language[] = ['tr', 'en'];

const translations: Record<Language, typeof tr> = {
  tr,
  en,
};

export function getTranslation(lang: Language = DEFAULT_LANGUAGE) {
  return translations[lang] ?? translations[DEFAULT_LANGUAGE];
}

export function t(keyPath: string, lang: Language = DEFAULT_LANGUAGE): string {
  const dict = getTranslation(lang);
  const keys = keyPath.split('.');
  let current: any = dict;

  for (const k of keys) {
    if (current && typeof current === 'object' && k in current) {
      current = current[k];
    } else {
      return keyPath;
    }
  }

  return typeof current === 'string' ? current : keyPath;
}
