import type { Locale } from './locale.ts';
import { cli as english } from './locales/en/cli.ts';
import { cli as portuguese } from './locales/pt-BR/cli.ts';
import type { CliMessages } from './messages/cli-messages.ts';

const MESSAGES: Readonly<Record<Locale, CliMessages>> = { en: english, 'pt-BR': portuguese };

export const cliMessagesFor = (locale: Locale): CliMessages => MESSAGES[locale];
