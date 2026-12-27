import type { VictoryReason } from '#domain/match/match.ts';
import type { Award } from '#domain/match/results/awards.ts';
import type { Person } from './person.ts';

export interface AwardMessages {
  title(kind: Award['kind']): string;
  detail(award: Award): string;
}

export interface NextRoomMessages {
  readonly opensIn: string;
  readonly alreadyIn: string;
  readonly firstIsHost: string;
}

export interface CeremonyMessages {
  victory(winner: Person, reason: VictoryReason): string;
  objectiveIntroduction(reason: VictoryReason): string;
  place(position: number): string;
  yourPlace(position: number): string;
  readonly you: string;
  readonly howItEnded: string;
  readonly awards: AwardMessages;
  readonly nextRoom: NextRoomMessages;
  readonly nextMatchIn: string;
  readonly joinNextMatch: string;
  readonly youHostNext: string;
  nextHost(host: string): string;
  hostAlreadyIn(host: string): string;
}
