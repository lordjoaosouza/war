import type { RoomEvent } from './room-event.ts';

export interface PacedEvents {
  readonly events: readonly RoomEvent[];
  readonly pace: number;
}

export const NO_EVENTS: PacedEvents = { events: [], pace: 1 };
