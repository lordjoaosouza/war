import type { RoomEvent } from './room-event.ts';
import type { RoomView, SelfView } from './room-view.ts';
import type { Violation } from './violation.ts';

export interface StateMessage {
  readonly type: 'state';
  readonly now: number;
  readonly room: RoomView;
  readonly events: readonly RoomEvent[];
  readonly self: SelfView | null;
  readonly invite: string | null;
}

export type ServerMessage =
  | StateMessage
  | { readonly type: 'edition'; readonly edition: string }
  | { readonly type: 'token'; readonly token: string }
  | { readonly type: 'accepted'; readonly order: number }
  | { readonly type: 'rejected'; readonly order: number | null; readonly violation: Violation }
  | { readonly type: 'pong'; readonly sentAt: number; readonly now: number };
