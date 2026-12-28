import type { VictoryReason } from '#domain/match/match.ts';
import type { Award } from '#domain/match/results/awards.ts';
import type { Person } from './person.ts';

export interface AwardMessages {
  title(kind: Award['kind']): string;
  detail(award: Award): string;
}

export interface NextMatchMessages {
  readonly startsIn: string;
  readonly alreadyIn: string;
  readonly firstIsHost: string;
  readonly join: string;
  readonly youAreHost: string;
  waitForHost(host: string): string;
  hostAlreadyIn(host: string): string;
}

export interface CeremonyMessages {
  victory(winner: Person, reason: VictoryReason): string;
  objectiveIntroduction(reason: VictoryReason): string;
  place(position: number): string;
  yourPlace(position: number): string;
  readonly you: string;
  readonly howItEnded: string;
  readonly awards: AwardMessages;
  readonly nextMatch: NextMatchMessages;
}
