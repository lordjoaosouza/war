import type { ContinentId } from '../board/continents.ts';
import type { TerritoryId } from '../board/territories.ts';
import type { PlayerId } from './match.ts';

export type RuleViolation =
  | { readonly code: 'playerCount'; readonly minimum: number; readonly maximum: number }
  | { readonly code: 'repeatedColor' }
  | { readonly code: 'notInMatch' }
  | { readonly code: 'matchOver' }
  | { readonly code: 'notYourTurn'; readonly currentPlayer: PlayerId }
  | { readonly code: 'placeArmiesFirst' }
  | { readonly code: 'timeToAttack' }
  | { readonly code: 'occupyFirst' }
  | { readonly code: 'attacksAreOver' }
  | { readonly code: 'territoryNotYours'; readonly territory: TerritoryId }
  | { readonly code: 'territoryAlreadyYours'; readonly territory: TerritoryId }
  | { readonly code: 'cardsNotInHand' }
  | { readonly code: 'invalidSet' }
  | { readonly code: 'tradeBeforePlacing'; readonly handLimit: number }
  | { readonly code: 'tradeRequired'; readonly handLimit: number }
  | { readonly code: 'nothingLeftToPlace' }
  | { readonly code: 'onlyInContinents'; readonly continents: readonly ContinentId[] }
  | { readonly code: 'tooManyToPlace' }
  | { readonly code: 'nothingPlacedHere' }
  | { readonly code: 'tooManyToWithdraw' }
  | { readonly code: 'armiesLeftToPlace'; readonly armies: number }
  | { readonly code: 'notNeighbors'; readonly from: TerritoryId; readonly to: TerritoryId }
  | { readonly code: 'guardMustStay'; readonly territory: TerritoryId }
  | { readonly code: 'invalidDice' }
  | { readonly code: 'occupationRange'; readonly minimum: number; readonly maximum: number }
  | { readonly code: 'moveOnlyBetweenNeighbors' }
  | { readonly code: 'noArmyCanLeave'; readonly territory: TerritoryId }
  | { readonly code: 'tooManyToMove'; readonly maximum: number }
  | { readonly code: 'nothingToUndo' };

export class RuleViolationError extends Error {
  readonly violation: RuleViolation;

  constructor(violation: RuleViolation) {
    super(violation.code);
    this.name = 'RuleViolationError';
    this.violation = violation;
  }
}
