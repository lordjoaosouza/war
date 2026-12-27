const MAXIMUM_LENGTH = 14;
const INVISIBLE_CHARACTERS = /[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Zl}\p{Zp}]/gu;
const WHITESPACE = /\s+/g;

const ignoringCaseAndAccents = new Intl.Collator('en', { sensitivity: 'base' });

export function normalizePlayerName(typed: string): string {
  const visible = typed.normalize('NFC').replace(INVISIBLE_CHARACTERS, '').replace(WHITESPACE, ' ').trim();
  return [...visible].slice(0, MAXIMUM_LENGTH).join('').trim();
}

export const isSameName = (a: string, b: string): boolean => ignoringCaseAndAccents.compare(a, b) === 0;
