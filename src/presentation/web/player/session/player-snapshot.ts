import type { Invite } from '#application/contracts/invite.ts';
import type { RoomView, SelfView } from '#application/contracts/room-view.ts';
import type { StateMessage } from '#application/contracts/server-message.ts';

export interface PlayerSnapshot {
  readonly room: RoomView;
  readonly self: SelfView;
  readonly invite: Invite;
}

const OUTSIDER: SelfView = { player: null, isHost: false, hasNextSeat: false, secrets: null };

export const snapshotOf = ({ room, self, invite }: StateMessage): PlayerSnapshot => ({
  room,
  self: self ?? OUTSIDER,
  invite,
});

export function keepMatchOnScreen(next: PlayerSnapshot, current: PlayerSnapshot | null): PlayerSnapshot {
  const { room, self } = next;
  if (room.stage !== 'ceremony') return next;
  const { id, seats, match } = room;
  return {
    ...next,
    room: { stage: 'match', id, seats, match, absence: null },
    self: { ...self, secrets: self.secrets ?? current?.self.secrets ?? null },
  };
}
