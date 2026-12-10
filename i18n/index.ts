import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as RNLocalize from "react-native-localize";
import AsyncStorage from "@react-native-async-storage/async-storage";

import en from "./locales/en.json";
import es from "./locales/es.json";

const resources = {
  en: { translation: en },
  es: { translation: es },
};

export const supportedLanguages = Object.keys(resources);

// Idioma elegido en Configuración: se guarda para que no vuelva al del teléfono al reabrir la app
const LANGUAGE_KEY = "app_language";
// La app está pensada para público hispanohablante: si el teléfono está en otro idioma, español
const DEFAULT_LANGUAGE = "es";

function detectDeviceLanguage(): string {
  const locales = RNLocalize.getLocales();
  if (Array.isArray(locales) && locales.length > 0) {
    const deviceLang = locales[0].languageCode.toLowerCase();
    return supportedLanguages.includes(deviceLang) ? deviceLang : DEFAULT_LANGUAGE;
  }
  return DEFAULT_LANGUAGE;
}

export function initI18n() {
  if (i18n.isInitialized) return i18n;

  i18n.use(initReactI18next).init({
    compatibilityJSON: "v4",
    resources,
    lng: detectDeviceLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
  });

  AsyncStorage.getItem(LANGUAGE_KEY)
    .then((saved) => {
      if (saved && supportedLanguages.includes(saved) && saved !== i18n.language) {
        i18n.changeLanguage(saved);
      }
    })
    .catch(() => {})
    .finally(() => {
      // Solo se guarda lo que elige el usuario (después de leer lo guardado)
      i18n.on("languageChanged", (lng) => {
        AsyncStorage.setItem(LANGUAGE_KEY, lng).catch(() => {});
      });
    });

  return i18n;
}

export default i18n;


