import type { TerritoryId } from '../../board/territories.ts';
import { isTradableSet } from '../../cards/card-set.ts';
import { cardOf, type CardId } from '../../cards/card.ts';
import { ARMIES_PER_OWNED_CARD, tradeValue } from '../../cards/trade-value.ts';
import type { PlayerContext } from '../match-context.ts';
import { claimObjective } from '../results/victory.ts';
import { RuleViolationError } from '../rule-violation.ts';
import type { OrderHandler } from './order.ts';
import { requirePhase } from './requirements.ts';

function reinforceOwnedCards({ match, player }: PlayerContext, cards: readonly CardId[]): TerritoryId[] {
  const reinforced = cards
    .map((id) => cardOf(id).territory)
    .filter((territory) => territory !== null)
    .filter((territory) => match.board[territory].owner === player.id);
  for (const territory of reinforced) match.board[territory].armies += ARMIES_PER_OWNED_CARD;
  return reinforced;
}

export const tradeCards: OrderHandler<'tradeCards'> = (context, { cards }) => {
  const { match, player, events } = context;
  requirePhase(match, 'reinforcement');
  if (!cards.every((id) => player.hand.includes(id))) throw new RuleViolationError({ code: 'cardsNotInHand' });
  if (!isTradableSet(cards)) throw new RuleViolationError({ code: 'invalidSet' });
  match.tradesMade++;
  const armies = tradeValue(match.tradesMade);
  match.pool.free += armies;
  match.discardPile.push(...cards);
  player.hand = player.hand.filter((id) => !cards.includes(id));
  const reinforced = reinforceOwnedCards(context, cards);
  events.push({ type: 'cardsTraded', player: player.id, cards: [...cards], armies, reinforced });
  claimObjective(context);
};
