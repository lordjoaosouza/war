import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import type { Scene } from './scene.ts';

const MARCH_MS = 1050;
const PAINT_MS = 1150;

export const occupationScene: Scene<'territoryOccupied'> = async (stage, event) => {
  const { board, world, sounds, battlefield, announcer, wait } = stage;
  const { player, from, to, armies } = event;
  battlefield.close();
  announcer.tell<'territoryOccupied'>(event);
  board.change(from, -armies);
  board.take(to, player, armies);
  await Promise.all([
    world.march(from, to, armies, MARCH_MS, () => sounds.tokenLanded()),
    world.paint(to, board.player(player).color, { durationMs: PAINT_MS, from }),
    wait(SCENE_TIMING.occupationMs),
  ]);
};
