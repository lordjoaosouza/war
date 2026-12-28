import type { Invite } from './invite.ts';
import type { PacedEvents } from './paced-events.ts';
import type { RoomView, SelfView } from './room-view.ts';
import type { Violation } from './violation.ts';

export interface StateMessage extends PacedEvents {
  readonly type: 'state';
  readonly now: number;
  readonly room: RoomView;
  readonly self: SelfView | null;
  readonly invite: Invite;
}

export type ServerMessage =
  | StateMessage
  | { readonly type: 'edition'; readonly edition: string }
  | { readonly type: 'token'; readonly token: string }
  | { readonly type: 'accepted'; readonly order: number }
  | { readonly type: 'rejected'; readonly order: number | null; readonly violation: Violation }
  | { readonly type: 'pong'; readonly sentAt: number; readonly now: number };
