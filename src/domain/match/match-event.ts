import type { ContinentId } from '../board/continents.ts';
import type { TerritoryId } from '../board/territories.ts';
import type { CardId } from '../cards/card.ts';
import type { ArmyMovement, Phase, PlayerId, Route, VictoryReason } from './match.ts';

export interface Roll {
  readonly player: PlayerId;
  readonly value: number;
}

export interface DealtTerritory {
  readonly territory: TerritoryId;
  readonly player: PlayerId;
}

export interface BattleOutcome {
  readonly attack: readonly number[];
  readonly defense: readonly number[];
  readonly attackLosses: number;
  readonly defenseLosses: number;
}

export interface BattleFought extends BattleOutcome, Readonly<Route> {
  readonly type: 'battleFought';
  readonly player: PlayerId;
  readonly defender: PlayerId;
  readonly conquered: boolean;
  readonly sameRouteAsBefore: boolean;
}

export interface PlacementChange {
  readonly player: PlayerId;
  readonly territory: TerritoryId;
  readonly armies: number;
}

export interface ContinentChange {
  readonly player: PlayerId;
  readonly continent: ContinentId;
}

export interface PlayerMovement extends Readonly<ArmyMovement> {
  readonly player: PlayerId;
}

export type MatchEvent =
  | {
      readonly type: 'dealerChosen';
      readonly rounds: readonly (readonly Roll[])[];
      readonly dealer: PlayerId;
    }
  | { readonly type: 'territoriesDealt'; readonly deal: readonly DealtTerritory[] }
  | {
      readonly type: 'turnStarted';
      readonly player: PlayerId;
      readonly round: number;
      readonly territoryArmies: number;
      readonly continentArmies: Readonly<Partial<Record<ContinentId, number>>>;
    }
  | {
      readonly type: 'cardsTraded';
      readonly player: PlayerId;
      readonly cards: readonly CardId[];
      readonly armies: number;
      readonly reinforced: readonly TerritoryId[];
    }
  | ({ readonly type: 'armiesPlaced' } & PlacementChange)
  | ({ readonly type: 'armiesWithdrawn' } & PlacementChange)
  | { readonly type: 'phaseStarted'; readonly player: PlayerId; readonly phase: Phase }
  | BattleFought
  | ({ readonly type: 'territoryOccupied' } & PlayerMovement)
  | ({ readonly type: 'continentConquered' } & ContinentChange)
  | ({ readonly type: 'continentLost' } & ContinentChange)
  | {
      readonly type: 'playerEliminated';
      readonly player: PlayerId;
      readonly by: PlayerId;
      readonly cardsInherited: number;
    }
  | ({ readonly type: 'armiesMoved' } & PlayerMovement)
  | ({ readonly type: 'movementUndone' } & PlayerMovement)
  | { readonly type: 'cardDrawn'; readonly player: PlayerId }
  | { readonly type: 'playerDeserted'; readonly player: PlayerId }
  | { readonly type: 'matchWon'; readonly player: PlayerId; readonly reason: VictoryReason };

export type MatchEventOf<Type extends MatchEvent['type']> = Extract<MatchEvent, { type: Type }>;
