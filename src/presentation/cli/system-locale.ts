import { matchLocale, type Locale } from '../i18n/locale.ts';

export function systemLocale(environment: NodeJS.ProcessEnv): Locale {
  const { WAR_LOCALE, LC_ALL, LC_MESSAGES, LANG } = environment;
  const preferences = [WAR_LOCALE, LC_ALL, LC_MESSAGES, LANG].filter((value) => value !== undefined && value !== '');
  return matchLocale(preferences as string[]);
}
