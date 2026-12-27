import type { Locale } from './locale.ts';
import { web as english } from './locales/en/web.ts';
import { web as portuguese } from './locales/pt-BR/web.ts';
import type { WebMessages } from './messages/web-messages.ts';

const MESSAGES: Readonly<Record<Locale, WebMessages>> = { en: english, 'pt-BR': portuguese };

export const webMessagesFor = (locale: Locale): WebMessages => MESSAGES[locale];
