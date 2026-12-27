import { areNeighbors } from '../../board/adjacency.ts';
import { recordBattle } from '../combat/battle-statistics.ts';
import { fightBattle } from '../combat/battle.ts';
import { conquerTerritory } from '../combat/conquer-territory.ts';
import type { OrderContext } from '../match-context.ts';
import type { Match, Route } from '../match.ts';
import { MAXIMUM_DICE } from '../match-limits.ts';
import { RuleViolationError } from '../rule-violation.ts';
import { GUARD_ARMIES } from '../turn/fortification.ts';
import type { OrderHandler, OrderOf } from './order.ts';
import { requireCount, requireOwnTerritory, requirePhase, requirePlayer } from './requirements.ts';

const isSameRoute = (previous: Route | null, { from, to }: Route): boolean =>
  previous?.from === from && previous.to === to;

function requireLegalAttack(context: OrderContext, { from, to, dice }: OrderOf<'attack'>): void {
  const { match, player } = context;
  requireOwnTerritory(context, from);
  if (match.board[to].owner === player.id) {
    throw new RuleViolationError({ code: 'territoryAlreadyYours', territory: to });
  }
  if (!areNeighbors(from, to)) throw new RuleViolationError({ code: 'notNeighbors', from, to });
  const freeToAttack = match.board[from].armies - GUARD_ARMIES;
  if (freeToAttack < 1) throw new RuleViolationError({ code: 'guardMustStay', territory: from });
  requireCount(dice, Math.min(MAXIMUM_DICE, freeToAttack), { code: 'invalidDice' });
}

const defenseDice = (match: Match, { to }: Route): number => Math.min(MAXIMUM_DICE, match.board[to].armies);

export const attack: OrderHandler<'attack'> = (context, order) => {
  const { match, player, random, events } = context;
  requirePhase(match, 'attack');
  requireLegalAttack(context, order);
  const route = { from: order.from, to: order.to };
  const defender = requirePlayer(match, match.board[route.to].owner);
  const outcome = fightBattle(order.dice, defenseDice(match, route), random);
  match.board[route.from].armies -= outcome.attackLosses;
  match.board[route.to].armies -= outcome.defenseLosses;
  recordBattle(player.statistics, defender.statistics, outcome);
  const conquered = match.board[route.to].armies === 0;
  const sameRouteAsBefore = isSameRoute(match.lastAttack, route);
  match.lastAttack = route;
  events.push({
    type: 'battleFought',
    player: player.id,
    defender: defender.id,
    ...route,
    ...outcome,
    conquered,
    sameRouteAsBefore,
  });
  if (conquered) conquerTerritory(context, defender, route, order.dice);
};
