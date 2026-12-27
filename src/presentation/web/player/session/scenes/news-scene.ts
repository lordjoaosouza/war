import { holdsOrders, sceneDuration } from '#application/pacing/scene-duration.ts';
import type { RoomEventType } from '#application/contracts/room-event.ts';
import type { PhoneScene } from './phone-scene.ts';

export const newsScene: PhoneScene<RoomEventType> = async (stage, event, next) => {
  stage.report(event, next);
  if (holdsOrders(event)) await stage.wait(sceneDuration(event));
};
