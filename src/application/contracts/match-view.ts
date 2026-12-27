import type { ArmyColor } from '#domain/army/army-color.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { CardId } from '#domain/cards/card.ts';
import type { Holding, Occupation, Phase, PlayerId, ReinforcementPool } from '#domain/match/match.ts';
import type { ObjectiveReplacement } from '#domain/match/objectives/active-objective.ts';
import type { ObjectiveProgress } from '#domain/match/objectives/objective-progress.ts';
import type { ObjectiveId } from '#domain/objectives/objective.ts';

export interface PlayerView {
  readonly id: PlayerId;
  readonly name: string;
  readonly color: ArmyColor;
  readonly territories: number;
  readonly armies: number;
  readonly cards: number;
  readonly eliminated: boolean;
  readonly deserted: boolean;
  readonly connected: boolean;
  readonly isComputer: boolean;
}

export type BoardView = Readonly<Record<TerritoryId, Readonly<Holding>>>;

export interface MatchView {
  readonly round: number;
  readonly currentPlayer: PlayerId;
  readonly phase: Phase;
  readonly players: readonly PlayerView[];
  readonly board: BoardView;
  readonly pool: Readonly<ReinforcementPool>;
  readonly occupation: Readonly<Occupation> | null;
  readonly nextTradeValue: number;
}

export interface AssignedObjective {
  readonly id: ObjectiveId;
  readonly replacement: ObjectiveReplacement | null;
}

export interface ObjectiveView extends AssignedObjective {
  readonly progress: readonly ObjectiveProgress[];
}

export type ArmiesByTerritory = Readonly<Partial<Record<TerritoryId, number>>>;

export interface SecretView {
  readonly hand: readonly CardId[];
  readonly objective: ObjectiveView;
  readonly placedThisTurn: ArmiesByTerritory;
  readonly movable: ArmiesByTerritory;
  readonly canUndoMovement: boolean;
  readonly conqueredThisTurn: boolean;
}
