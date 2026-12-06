import i18n, { ParseKeys, use } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import { i18nResources } from "./locales";

export const defaultNS = ["frontend", "public"] as const;

export type KnownLanguage = keyof typeof i18nResources;
export const knownLanguages = Object.keys(i18nResources).filter((lang): lang is KnownLanguage =>
  Object.hasOwn(i18nResources, lang),
);

export type TKey = ParseKeys;

/** Placeholder language for state initialized before the settings are loaded. */
export const FALLBACK_LANGUAGE: KnownLanguage = "fi";

/** Initializes i18n. Must be called before rendering, once the default language is known. */
export function initI18n(defaultLanguage: string) {
  void use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: i18nResources,
      fallbackLng: defaultLanguage,
      defaultNS,
      supportedLngs: knownLanguages,
      detection: {
        // The default order ends with the static <html lang>, which would always match before fallbackLng.
        order: ["querystring", "localStorage", "navigator"],
      },
      interpolation: {
        // for React
        escapeValue: false,
      },
      debug: !PROD,
      react: {
        nsMode: "fallback",
      },
    });
}

if (import.meta.hot) {
  // In development, accept updated translations without reloading the entire app.
  import.meta.hot.accept("./locales", (module) => {
    if (!module) return;
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- dev-only hot reload of our own locale module
    const newResources = module.i18nResources as Record<string, Record<string, string>>;
    for (const lang of Object.keys(newResources)) {
      for (const ns of Object.keys(newResources[lang])) {
        i18n.addResourceBundle(lang, ns, newResources[lang][ns], true, true);
      }
    }
    // react-i18next doesn't re-render on resource changes by default, so emit a language change.
    void i18n.changeLanguage(i18n.language);
  });
}

export default i18n;
