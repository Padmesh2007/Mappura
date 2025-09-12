import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Translation files
import en from './locales/en.json';
import hi from './locales/hi.json';

const resources = {
  en: { translation: en },
  hi: { translation: hi }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('fra-language') || 'en',
    fallbackLng: 'en',
    debug: false,
    
    interpolation: {
      escapeValue: false,
    },
    
    // Custom namespace and key separator
    keySeparator: '.',
    nsSeparator: ':',
  });

export default i18n;