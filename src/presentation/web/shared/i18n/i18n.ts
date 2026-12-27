import { computed, effect, signal, untracked } from '@preact/signals';
import { matchLocale, type Locale } from '../../../i18n/locale.ts';
import type { WebMessages } from '../../../i18n/messages/web-messages.ts';
import { webMessagesFor } from '../../../i18n/web-messages-for.ts';
import { deviceStorage, STORAGE_KEYS } from '../storage/browser-storage.ts';

const LANGUAGE_PARAMETER = 'lang';

const requestedLanguage = (): string | null => new URLSearchParams(location.search).get(LANGUAGE_PARAMETER);

const preferredLanguages = (): string[] =>
  [requestedLanguage(), deviceStorage.read(STORAGE_KEYS.locale), ...navigator.languages].filter((tag) => tag !== null);

export const locale = signal<Locale>(matchLocale(preferredLanguages()));

export const messages = computed(() => webMessagesFor(locale.value));

function forgetRequestedLanguage(): void {
  if (!requestedLanguage()) return;
  const url = new URL(location.href);
  url.searchParams.delete(LANGUAGE_PARAMETER);
  history.replaceState(null, '', url);
}

export function chooseLocale(chosen: Locale): void {
  locale.value = chosen;
  deviceStorage.write(STORAGE_KEYS.locale, chosen);
  forgetRequestedLanguage();
}

export const declareDocumentLanguage = (): (() => void) =>
  effect(() => {
    document.documentElement.lang = locale.value;
  });

export function onLanguageChange(listener: (messages: WebMessages) => void): () => void {
  let isFirstRun = true;
  return effect(() => {
    const current = messages.value;
    if (isFirstRun) isFirstRun = false;
    else untracked(() => listener(current));
  });
}
