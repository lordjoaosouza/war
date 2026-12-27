import type { PlayerId } from '#domain/match/match.ts';

export interface Person {
  readonly name: string;
  readonly isReader: boolean;
}

export type DescribePerson = (player: PlayerId) => Person;

export type NameOf = (player: PlayerId) => string;
