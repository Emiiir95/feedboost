import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import fr from '@/locales/fr.json';

const FALLBACK_LANGUAGE = 'fr';

const resources = {
  fr: {
    translation: fr,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    fallbackLng: FALLBACK_LANGUAGE,

    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
