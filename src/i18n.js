import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ru from './locales/ru.json';
import en from './locales/en.json';

function getSavedLanguage() {
    try {
        return window.localStorage.getItem('weather-app-language') || 'ru';
    } catch {
        return 'ru';
    }
}

i18n
    .use(initReactI18next)
    .init({
        resources: {
            ru: { translation: ru },
            en: { translation: en },
        },
        lng: getSavedLanguage(),
        fallbackLng: 'ru',
        interpolation: { escapeValue: false },
    });

if (typeof document !== 'undefined') {
    document.documentElement.lang = i18n.resolvedLanguage || i18n.language;
}

i18n.on('languageChanged', (language) => {
    if (typeof document !== 'undefined') document.documentElement.lang = language;
    try {
        window.localStorage.setItem('weather-app-language', language);
    } catch {
        // Language switching still works when storage is unavailable.
    }
});

export default i18n;
