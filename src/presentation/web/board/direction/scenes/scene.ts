import type { RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { RoomView } from '#application/contracts/room-view.ts';
import type { Stage } from '../stage.ts';

export interface Cue {
  readonly after: RoomView;
  readonly isRushed: boolean;
}

export type Scene<Type extends RoomEventType> = (
  stage: Stage,
  event: RoomEventOf<Type>,
  cue: Cue,
) => Promise<void> | void;
