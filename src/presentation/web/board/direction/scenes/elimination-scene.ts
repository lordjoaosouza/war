import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import type { Phrase } from '../../../shared/i18n/phrase.ts';
import type { Scene } from './scene.ts';

const SHAKE = 1.1;

export const eliminationScene: Scene<'playerEliminated'> = (stage, { player, by, cardsInherited }) => {
  const { board, world, sounds, battlefield, announcer } = stage;
  const { name, color } = board.player(player);
  const conqueror = board.player(by).name;
  battlefield.close();
  board.updatePlayer(player, () => ({ eliminated: true, cards: 0 }));
  sounds.playerEliminated();
  world.shake(SHAKE);
  const detail: Phrase = ({ board: { announcements } }) =>
    cardsInherited
      ? announcements.cardsInherited(conqueror, cardsInherited, name)
      : announcements.eliminatedBy(conqueror);
  return announcer.announce(
    {
      color,
      isLoss: true,
      lines: [
        { text: () => name, sizeRem: 8 },
        { text: (messages) => messages.board.announcements.eliminated, sizeRem: 5.4 },
      ],
      detail,
    },
    SCENE_TIMING.eliminationMs,
  );
};
