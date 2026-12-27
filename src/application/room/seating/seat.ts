import type { ArmyColor } from '#domain/army/army-color.ts';
import type { PlayerId } from '#domain/match/match.ts';

export interface Seat {
  readonly id: PlayerId;
  readonly name: string;
  color: ArmyColor;
  tokens: string[];
  disconnectedAt: number | null;
  missedLastTurn: boolean;
}
