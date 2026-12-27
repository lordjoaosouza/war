import { HAND_LIMIT } from '../../cards/trade-value.ts';
import { shuffle } from '../../random/random-source.ts';
import type { OrderContext } from '../match-context.ts';
import { passTurn } from './pass-turn.ts';

function drawConquestCard({ match, player, random, events }: OrderContext): void {
  if (!match.conqueredThisTurn || player.hand.length >= HAND_LIMIT) return;
  if (match.drawPile.length === 0) {
    match.drawPile = shuffle(match.discardPile, random);
    match.discardPile = [];
  }
  const card = match.drawPile.pop();
  if (!card) return;
  player.hand.push(card);
  events.push({ type: 'cardDrawn', player: player.id });
}

export function endTurn(context: OrderContext): void {
  drawConquestCard(context);
  passTurn(context);
}
