import type { ArmyColor } from '../army/army-color.ts';
import type { ContinentId } from '../board/continents.ts';
import type { TerritoryId } from '../board/territories.ts';
import type { CardId } from '../cards/card.ts';
import type { ObjectiveId } from '../objectives/objective.ts';

export type PlayerId = string;

export type Phase = 'reinforcement' | 'attack' | 'occupation' | 'fortification' | 'finished';

export type VictoryReason = 'objective' | 'domination' | 'walkover';

export interface Holding {
  owner: PlayerId;
  armies: number;
}

export interface ReinforcementPool {
  free: number;
  byContinent: Partial<Record<ContinentId, number>>;
}

export interface Placement {
  fromFree: number;
  fromContinent: number;
}

export interface Route {
  from: TerritoryId;
  to: TerritoryId;
}

export interface Occupation extends Route {
  minimum: number;
  maximum: number;
}

export interface ArmyMovement extends Route {
  armies: number;
}

export interface PlayerStatistics {
  conquests: number;
  attackersRepelled: number;
  diceTotal: number;
  diceRolled: number;
}

export interface Player {
  readonly id: PlayerId;
  readonly name: string;
  readonly color: ArmyColor;
  hand: CardId[];
  objective: ObjectiveId;
  eliminated: boolean;
  eliminatedBy: PlayerId | null;
  eliminationOrder: number | null;
  deserted: boolean;
  statistics: PlayerStatistics;
}

export interface Winner {
  player: PlayerId;
  reason: VictoryReason;
}

export interface Match {
  players: Player[];
  board: Record<TerritoryId, Holding>;
  currentPlayerIndex: number;
  round: number;
  phase: Phase;
  pool: ReinforcementPool;
  placements: Partial<Record<TerritoryId, Placement>>;
  drawPile: CardId[];
  discardPile: CardId[];
  tradesMade: number;
  conqueredThisTurn: boolean;
  occupation: Occupation | null;
  lastAttack: Route | null;
  movements: ArmyMovement[];
  winner: Winner | null;
}
