export const LOCALES = ['pt-BR', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

const DEFAULT_LOCALE: Locale = 'en';

const languageOf = (tag: string): string => tag.toLowerCase().split(/[-_.]/)[0];

const findLocale = (tag: string): Locale | undefined =>
  LOCALES.find((locale) => languageOf(locale) === languageOf(tag));

export function matchLocale(preferredTags: readonly string[]): Locale {
  for (const tag of preferredTags) {
    const locale = findLocale(tag);
    if (locale) return locale;
  }
  return DEFAULT_LOCALE;
}
