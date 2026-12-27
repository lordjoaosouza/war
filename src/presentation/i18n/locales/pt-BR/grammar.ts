import type { Person } from '../../messages/person.ts';

const LANGUAGE = 'pt-BR';

const conjunction = new Intl.ListFormat(LANGUAGE, { type: 'conjunction' });
const averages = new Intl.NumberFormat(LANGUAGE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export type Article = 'o' | 'a' | null;

export type Preposition = 'de' | 'em' | 'a';

const CONTRACTIONS: Readonly<Record<Preposition, Readonly<Record<'o' | 'a', string>>>> = {
  de: { o: 'do', a: 'da' },
  em: { o: 'no', a: 'na' },
  a: { o: 'ao', a: 'à' },
};

export const withArticle = (article: Article, name: string): string => (article ? `${article} ${name}` : name);

export const withPreposition = (preposition: Preposition, article: Article, name: string): string =>
  `${article ? CONTRACTIONS[preposition][article] : preposition} ${name}`;

export const list = (items: readonly string[]): string => conjunction.format(items);

export const average = (value: number): string => averages.format(value);

export const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

export const capitalized = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export const subject = ({ name, isReader }: Person): string => (isReader ? 'Você' : name);

export const object = ({ name, isReader }: Person): string => (isReader ? 'você' : name);
