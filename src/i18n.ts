import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import {initReactI18next} from "react-i18next";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            fr: {translation: fr},
            en: {translation: en},
        },
        fallbackLng: "fr",
        supportedLngs: ["fr", "en"],
        nonExplicitSupportedLngs: true,
        load: "languageOnly",
        interpolation: {
            escapeValue: false,
        },
        returnNull: false,
    });

export default i18n;
