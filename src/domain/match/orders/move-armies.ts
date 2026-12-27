import { areNeighbors } from '../../board/adjacency.ts';
import { claimObjective } from '../results/victory.ts';
import { RuleViolationError } from '../rule-violation.ts';
import { armiesFreeToMove } from '../turn/fortification.ts';
import type { OrderHandler } from './order.ts';
import { requireCount, requireOwnTerritory, requirePhase } from './requirements.ts';

export const moveArmies: OrderHandler<'moveArmies'> = (context, { from, to, armies }) => {
  const { match, player, events } = context;
  requirePhase(match, 'fortification');
  requireOwnTerritory(context, from);
  requireOwnTerritory(context, to);
  if (!areNeighbors(from, to)) throw new RuleViolationError({ code: 'moveOnlyBetweenNeighbors' });
  const maximum = armiesFreeToMove(match, from);
  if (maximum === 0) throw new RuleViolationError({ code: 'noArmyCanLeave', territory: from });
  requireCount(armies, maximum, { code: 'tooManyToMove', maximum });
  match.board[from].armies -= armies;
  match.board[to].armies += armies;
  match.movements.push({ from, to, armies });
  events.push({ type: 'armiesMoved', player: player.id, from, to, armies });
  claimObjective(context);
};
