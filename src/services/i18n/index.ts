import i18next from 'i18next';

import languageDetector from './language-detector';
import ruplurProcessor, { rp } from './russian-plural';

export const i18n = {
  init() {
    return i18next
      .use(languageDetector as any)
      .use(ruplurProcessor)
      .use(rp)
      .init({
        debug: false,
        resources: {
          en: { translation: require('./en.json') },
          ru: { translation: require('./ru.json') },
        },
      });
  },
  setLang(lang: string) {
    i18next.changeLanguage(lang);
  },
  getLocale() {
    return i18next.language.split('-')[0] || 'ru';
  },
};

export const t = (key: string, options?: Record<string, unknown>): string =>
  options ? (i18next.t(key, options) as string) : (i18next.t(key) as string);
