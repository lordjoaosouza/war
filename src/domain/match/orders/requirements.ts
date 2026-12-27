import type { TerritoryId } from '../../board/territories.ts';
import type { PlayerContext } from '../match-context.ts';
import { currentPlayer, findPlayer } from '../match-queries.ts';
import type { Match, Phase, Player, PlayerId } from '../match.ts';
import { RuleViolationError, type RuleViolation } from '../rule-violation.ts';

const VIOLATION_BY_PHASE: Readonly<Record<Phase, RuleViolation>> = {
  reinforcement: { code: 'placeArmiesFirst' },
  attack: { code: 'timeToAttack' },
  occupation: { code: 'occupyFirst' },
  fortification: { code: 'attacksAreOver' },
  finished: { code: 'matchOver' },
};

export function requirePhase({ phase }: Match, ...allowed: Phase[]): void {
  if (!allowed.includes(phase)) throw new RuleViolationError(VIOLATION_BY_PHASE[phase]);
}

export function requirePlayer(match: Match, id: PlayerId): Player {
  const player = findPlayer(match, id);
  if (!player) throw new RuleViolationError({ code: 'notInMatch' });
  return player;
}

export function requireTurnOf(match: Match, id: PlayerId): Player {
  const player = requirePlayer(match, id);
  const current = currentPlayer(match);
  if (current !== player) throw new RuleViolationError({ code: 'notYourTurn', currentPlayer: current.id });
  return player;
}

export function requireOwnTerritory({ match, player }: PlayerContext, territory: TerritoryId): void {
  if (match.board[territory].owner !== player.id) {
    throw new RuleViolationError({ code: 'territoryNotYours', territory });
  }
}

export function requireCount(count: number, maximum: number, violation: RuleViolation): void {
  requireCountBetween(count, 1, maximum, violation);
}

export function requireCountBetween(count: number, minimum: number, maximum: number, violation: RuleViolation): void {
  if (!Number.isInteger(count) || count < minimum || count > maximum) throw new RuleViolationError(violation);
}
