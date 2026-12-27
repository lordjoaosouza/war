import { HAND_LIMIT } from '../../cards/trade-value.ts';
import type { OrderContext } from '../match-context.ts';
import type { Player } from '../match.ts';

function inheritHand({ match, player, random }: OrderContext, eliminated: Player): number {
  const inherited = eliminated.hand;
  eliminated.hand = [];
  player.hand.push(...inherited);
  while (player.hand.length > HAND_LIMIT) match.discardPile.push(...player.hand.splice(random(player.hand.length), 1));
  return inherited.length;
}

export function eliminatePlayer(context: OrderContext, eliminated: Player): void {
  const { match, player, events } = context;
  eliminated.eliminationOrder = match.players.filter((other) => other.eliminated).length;
  eliminated.eliminated = true;
  eliminated.eliminatedBy = player.id;
  const cardsInherited = inheritHand(context, eliminated);
  events.push({ type: 'playerEliminated', player: eliminated.id, by: player.id, cardsInherited });
}
