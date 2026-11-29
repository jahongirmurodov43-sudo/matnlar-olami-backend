import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uz from './locales/uz.json';
import ru from './locales/ru.json';
import en from './locales/en.json';
import kaa from './locales/kaa.json';

// Platforma qo'llab-quvvatlaydigan tillar. Bu ro'yxat backend'dagi
// backend/models/Text.js → LANGUAGES bilan bir xil bo'lishi kerak.
// speech — brauzerning ovozli o'qish (SpeechSynthesis) tili;
// qoraqalpoq ovozi brauzerlarda yo'q, shuning uchun o'zbekcha ovoz ishlatiladi.
export const LANGUAGES = [
  // O'zbekcha interfeys 2021-yilgi yangi lotin alifbosi loyihasida (ş, ç, ō, ḡ)
  { code: 'uz',  label: 'Ōzbekça',       short: 'UZ', speech: 'uz-UZ', date: 'uz-UZ' },
  { code: 'ru',  label: 'Русский',       short: 'RU', speech: 'ru-RU', date: 'ru-RU' },
  { code: 'en',  label: 'English',       short: 'EN', speech: 'en-US', date: 'en-GB' },
  { code: 'kaa', label: 'Qaraqalpaqsha', short: 'QQ', speech: 'uz-UZ', date: 'uz-UZ' },
];

export const LANGUAGE_CODES = LANGUAGES.map(l => l.code);
export const DEFAULT_LANGUAGE = 'uz';
export const isSupportedLanguage = (code) => LANGUAGE_CODES.includes(code);
export const languageMeta = (code) => LANGUAGES.find(l => l.code === code) || LANGUAGES[0];

const STORAGE_KEY = 'lang';
const saved = localStorage.getItem(STORAGE_KEY);

i18n.use(initReactI18next).init({
  resources: {
    uz: { translation: uz },
    ru: { translation: ru },
    en: { translation: en },
    kaa: { translation: kaa },
  },
  lng: isSupportedLanguage(saved) ? saved : DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: LANGUAGE_CODES,
  interpolation: { escapeValue: false }, // React o'zi xavfsiz qiladi
});

const applyLanguage = (lng) => {
  document.documentElement.lang = lng;
  document.title = i18n.t('app.title');
  localStorage.setItem(STORAGE_KEY, lng);
};
applyLanguage(i18n.resolvedLanguage || DEFAULT_LANGUAGE);
i18n.on('languageChanged', applyLanguage);

// Choraklar rim raqamlarida ko'rsatiladi (I-chorak, II-chorak ...)
export const ROMAN = ['I', 'II', 'III', 'IV'];

export default i18n;
