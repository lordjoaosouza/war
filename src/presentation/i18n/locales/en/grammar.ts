import type { Person } from '../../messages/person.ts';

const LANGUAGE = 'en';

const conjunction = new Intl.ListFormat(LANGUAGE, { type: 'conjunction' });
const ordinals = new Intl.PluralRules(LANGUAGE, { type: 'ordinal' });
const averages = new Intl.NumberFormat(LANGUAGE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ORDINAL_SUFFIXES: Readonly<Record<Intl.LDMLPluralRule, string>> = {
  zero: 'th',
  one: 'st',
  two: 'nd',
  few: 'rd',
  many: 'th',
  other: 'th',
};

export const list = (items: readonly string[]): string => conjunction.format(items);

export const ordinal = (position: number): string => `${position}${ORDINAL_SUFFIXES[ordinals.select(position)]}`;

export const average = (value: number): string => averages.format(value);

export const possessive = (name: string): string => `${name}’s`;

export const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

export const subject = ({ name, isReader }: Person): string => (isReader ? 'You' : name);

export const object = ({ name, isReader }: Person): string => (isReader ? 'you' : name);

export const verb = ({ isReader }: Person, forReader: string, forOthers = `${forReader}s`): string =>
  isReader ? forReader : forOthers;

export const does = (person: Person, forReader: string, forOthers?: string): string =>
  `${subject(person)} ${verb(person, forReader, forOthers)}`;
