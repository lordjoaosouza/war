import type { RoomEventOf } from '#application/contracts/room-event.ts';
import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import type { Stage } from '../stage.ts';
import type { Scene } from './scene.ts';

const LANDING_MARGIN_MS = 120;

type MovementEvent = RoomEventOf<'armiesMoved'> | RoomEventOf<'movementUndone'>;

function march({ board, world, sounds, landings, wait }: Stage, { from, to, armies }: MovementEvent): Promise<void> {
  const durationMs = SCENE_TIMING.movementMs - LANDING_MARGIN_MS;
  landings.track(world.march(from, to, armies, durationMs, () => sounds.tokenLanded()));
  board.change(from, -armies);
  board.change(to, armies);
  return wait(SCENE_TIMING.movementMs);
}

export const movementScene: Scene<'armiesMoved'> = (stage, event) => {
  stage.battlefield.leave();
  stage.announcer.tell<'armiesMoved'>(event);
  return march(stage, event);
};

export const undoneMovementScene: Scene<'movementUndone'> = (stage, event) => {
  stage.battlefield.leave();
  stage.announcer.tell<'movementUndone'>(event);
  return march(stage, event);
};
