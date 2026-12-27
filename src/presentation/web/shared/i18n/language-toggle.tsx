import { LOCALES } from '../../../i18n/locale.ts';
import { webMessagesFor } from '../../../i18n/web-messages-for.ts';
import { chooseLocale, locale } from './i18n.ts';

export interface LanguageToggleProps {
  readonly class?: string;
}

export function LanguageToggle({ class: className }: LanguageToggleProps) {
  const next = LOCALES[(LOCALES.indexOf(locale.value) + 1) % LOCALES.length];
  return (
    <button type="button" class={className} lang={next} onClick={() => chooseLocale(next)}>
      {webMessagesFor(next).screen.languageName}
    </button>
  );
}
