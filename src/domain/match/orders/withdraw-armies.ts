import { continentOf } from '../../board/territories.ts';
import { returnToPool } from '../reinforcement/reinforcement-pool.ts';
import { RuleViolationError } from '../rule-violation.ts';
import type { OrderHandler } from './order.ts';
import { requireCount, requireOwnTerritory, requirePhase } from './requirements.ts';

export const withdrawArmies: OrderHandler<'withdrawArmies'> = (context, { territory, armies }) => {
  const { match, player, events } = context;
  requirePhase(match, 'reinforcement');
  requireOwnTerritory(context, territory);
  const placement = match.placements[territory];
  if (!placement) throw new RuleViolationError({ code: 'nothingPlacedHere' });
  const placed = placement.fromFree + placement.fromContinent;
  requireCount(armies, placed, { code: 'tooManyToWithdraw' });
  const fromFree = Math.min(armies, placement.fromFree);
  const returned = { fromFree, fromContinent: armies - fromFree };
  returnToPool(match.pool, continentOf(territory), returned);
  placement.fromFree -= returned.fromFree;
  placement.fromContinent -= returned.fromContinent;
  if (armies === placed) delete match.placements[territory];
  match.board[territory].armies -= armies;
  events.push({ type: 'armiesWithdrawn', player: player.id, territory, armies });
};
