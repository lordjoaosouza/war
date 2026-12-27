import type { Scene } from './scene.ts';

const CARD_PAUSE_MS = 500;
const PRESENCE_PAUSE_MS = 700;

export const cardScene: Scene<'cardDrawn'> = ({ board, sounds, announcer, wait }, event, { isRushed }) => {
  board.changeHand(event.player, 1);
  sounds.whoosh(0.5);
  announcer.tell<'cardDrawn'>(event);
  return wait(isRushed ? 0 : CARD_PAUSE_MS);
};

export const desertionScene: Scene<'playerDeserted'> = ({ sounds, announcer, wait }, event, { isRushed }) => {
  sounds.whoosh(0.7);
  announcer.tell<'playerDeserted'>(event);
  return wait(isRushed ? 0 : PRESENCE_PAUSE_MS);
};

export const returnScene: Scene<'playerReturned'> = ({ sounds, announcer, wait }, event, { isRushed }) => {
  sounds.whoosh(0.7);
  announcer.tell<'playerReturned'>(event);
  return wait(isRushed ? 0 : PRESENCE_PAUSE_MS);
};
