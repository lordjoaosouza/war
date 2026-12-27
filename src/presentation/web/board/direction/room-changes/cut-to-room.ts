import type { RoomView } from '#application/contracts/room-view.ts';
import type { Stage } from '../stage.ts';
import { followRoom } from './follow-room.ts';

export function cutToRoom(stage: Stage, room: RoomView): void {
  const { view, announcer, battlefield, camera, celebration, dice } = stage;
  view.announcement.value = null;
  view.rollOff.value = null;
  view.trade.value = null;
  announcer.silence();
  battlefield.reset();
  dice.clear();
  celebration.stop();
  followRoom(stage, room, true);
  if (room.stage === 'match') camera.cutToWorld();
}
