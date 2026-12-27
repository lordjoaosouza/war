import type { RoomEventOf } from '#application/contracts/room-event.ts';
import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import { cardOf } from '#domain/cards/card.ts';
import { ARMIES_PER_OWNED_CARD } from '#domain/cards/trade-value.ts';
import type { TradedCard } from '../../view/board-view.ts';
import type { Stage } from '../stage.ts';
import type { Scene } from './scene.ts';

const CARD_INTERVAL_MS = 260;
const VALUE_REVEAL_MS = 620;
const LANDING_MS = 520;

function describeCards({ board }: Stage, { cards, reinforced }: RoomEventOf<'cardsTraded'>): TradedCard[] {
  return cards.map((id) => {
    const { territory } = cardOf(id);
    return {
      id,
      owner: territory && board.ownerColorOf(territory),
      isReinforced: territory !== null && reinforced.includes(territory),
    };
  });
}

function addToPool({ view }: Stage, armies: number): void {
  const turn = view.turn.value;
  if (turn) view.turn.value = { ...turn, pool: { ...turn.pool, free: turn.pool.free + armies } };
}

export const tradeScene: Scene<'cardsTraded'> = async (stage, event) => {
  const { view, board, world, sounds, battlefield, announcer, landings, wait } = stage;
  const { player, cards, armies, reinforced } = event;
  const { name, color } = board.player(player);
  battlefield.leave();
  announcer.silence();
  view.trade.value = { number: announcer.nextNumber(), name, color, armies, cards: describeCards(stage, event) };
  for (const position of cards.keys()) {
    await wait(CARD_INTERVAL_MS);
    sounds.cardTraded(position);
  }
  board.changeHand(player, -cards.length);
  addToPool(stage, armies);
  await wait(VALUE_REVEAL_MS);
  for (const territory of reinforced) {
    landings.track(world.reinforce(territory, ARMIES_PER_OWNED_CARD, LANDING_MS, () => sounds.tokenLanded()));
    board.change(territory, ARMIES_PER_OWNED_CARD);
  }
  await wait(SCENE_TIMING.tradeMs - CARD_INTERVAL_MS * cards.length - VALUE_REVEAL_MS);
  view.trade.value = null;
};
