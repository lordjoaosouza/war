import type { ArmyColor } from '#domain/army/army-color.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { ComputerLevel } from '../computer/computer-level.ts';
import type { CeremonyView } from './ceremony-view.ts';
import type { MatchView, SecretView } from './match-view.ts';

export interface SeatView {
  readonly id: PlayerId;
  readonly name: string;
  readonly color: ArmyColor;
  readonly connected: boolean;
  readonly isHost: boolean;
  readonly isComputer: boolean;
}

export interface AbsenceView {
  readonly player: PlayerId;
  readonly passesAt: number;
}

interface RoomIdentity {
  readonly id: string;
  readonly seats: readonly SeatView[];
}

export interface LobbyRoomView extends RoomIdentity {
  readonly stage: 'lobby';
  readonly computerLevel: ComputerLevel;
}

export interface MatchRoomView extends RoomIdentity {
  readonly stage: 'match';
  readonly match: MatchView;
  readonly absence: AbsenceView | null;
}

export interface CeremonyRoomView extends RoomIdentity {
  readonly stage: 'ceremony';
  readonly match: MatchView;
  readonly ceremony: CeremonyView;
}

export type RoomView = LobbyRoomView | MatchRoomView | CeremonyRoomView;

export type RoomStageName = RoomView['stage'];

export interface SelfView {
  readonly player: PlayerId | null;
  readonly isHost: boolean;
  readonly hasNextSeat: boolean;
  readonly secrets: SecretView | null;
}
