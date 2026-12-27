import type { Plugin } from 'vite';
import { LOCALES } from '../i18n/locale.ts';
import { webMessagesFor } from '../i18n/web-messages-for.ts';

const invitation = (): string => LOCALES.map((locale) => webMessagesFor(locale).screen.invitation).join(' ');

export const linkPreview = (): Plugin => ({
  name: 'link-preview',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { property: 'og:description', content: invitation() }, injectTo: 'head' },
  ],
});
