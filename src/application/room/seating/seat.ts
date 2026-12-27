import type { ArmyColor } from '#domain/army/army-color.ts';
import type { PlayerId } from '#domain/match/match.ts';

export interface PersonSeat {
  readonly kind: 'person';
  readonly id: PlayerId;
  readonly name: string;
  color: ArmyColor;
  tokens: string[];
  disconnectedAt: number | null;
  missedLastTurn: boolean;
}

export interface ComputerSeat {
  readonly kind: 'computer';
  readonly id: PlayerId;
  name: string;
  color: ArmyColor;
}

export type Seat = PersonSeat | ComputerSeat;

export const isPerson = (seat: Seat): seat is PersonSeat => seat.kind === 'person';

export const isComputer = (seat: Seat): seat is ComputerSeat => seat.kind === 'computer';
