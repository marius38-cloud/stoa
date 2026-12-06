import { defaultLocale, dictionaries, type Locale } from "./config";

function lookup(dict: unknown, path: string): string | undefined {
  const value = path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, dict);
  return typeof value === "string" ? value : undefined;
}

export type Translator = (key: string, vars?: Record<string, string | number>) => string;

/** Dot-path translator with English fallback. `{{var}}` placeholders are interpolated. */
export function createTranslator(locale: Locale): Translator {
  return (key, vars) => {
    const raw = lookup(dictionaries[locale], key) ?? lookup(dictionaries[defaultLocale], key) ?? key;
    if (!vars) return raw;
    return Object.entries(vars).reduce(
      (text, [varName, varValue]) => text.replaceAll(`{{${varName}}}`, String(varValue)),
      raw
    );
  };
}
