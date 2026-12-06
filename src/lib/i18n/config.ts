import en from "@/locales/en.json";
import nl from "@/locales/nl.json";
import ro from "@/locales/ro.json";
import de from "@/locales/de.json";
import fr from "@/locales/fr.json";
import es from "@/locales/es.json";
import it from "@/locales/it.json";

export const locales = ["en", "nl", "ro", "de", "fr", "es", "it"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  nl: "Nederlands",
  ro: "Română",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  it: "Italiano",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const dictionaries: Record<Locale, any> = { en, nl, ro, de, fr, es, it };

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export const LOCALE_COOKIE = "philosophy_coach_locale";
