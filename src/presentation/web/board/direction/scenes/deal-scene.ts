import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import type { Scene } from './scene.ts';

const PAINT_MS = 420;
const LANDING_MS = 420;

export const dealScene: Scene<'territoriesDealt'> = async (stage, { deal }) => {
  const { board, world, sounds, announcer, movements, landings, wait } = stage;
  announcer.narrate((messages) => messages.board.rollOff.dealing, null);
  for (const { territory, player } of deal) {
    board.take(territory, player, 1);
    movements.track(world.paint(territory, board.player(player).color, { durationMs: PAINT_MS }));
    landings.track(world.reinforce(territory, 1, LANDING_MS, () => sounds.tokenLanded()));
    await wait(SCENE_TIMING.dealPerCardMs);
  }
  announcer.silence();
  sounds.music.play('order');
  await announcer.announce(
    {
      color: null,
      lines: [{ text: (messages) => messages.board.announcements.objectivesDealt, sizeRem: 7 }],
      detail: (messages) => messages.board.announcements.objectivesHint,
    },
    SCENE_TIMING.objectivesMs,
  );
};
