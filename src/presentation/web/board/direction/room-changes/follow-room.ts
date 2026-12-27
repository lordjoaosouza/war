import type { LobbyRoomView, RoomView } from '#application/contracts/room-view.ts';
import type { Stage } from '../stage.ts';
import { followMatch } from './follow-match.ts';
import { openCeremony } from './open-ceremony.ts';
import { openLobby } from './open-lobby.ts';

const hasNewcomer = (lobby: LobbyRoomView, previous: RoomView | null): boolean =>
  previous?.id === lobby.id && lobby.seats.some(({ id }) => previous.seats.every((seat) => seat.id !== id));

function followLobby(stage: Stage, lobby: LobbyRoomView, previous: RoomView | null, isInstant: boolean): void {
  if (stage.view.stage.value !== 'lobby') return openLobby(stage, isInstant || !previous);
  if (hasNewcomer(lobby, previous)) stage.sounds.playerJoined();
}

export function followRoom(stage: Stage, room: RoomView, isInstant = false): void {
  const { view } = stage;
  const previous = view.room.value;
  view.room.value = room;
  if (room.stage === 'lobby') return followLobby(stage, room, previous, isInstant);
  followMatch(stage, room.match, isInstant);
  if (room.stage === 'ceremony') openCeremony(stage, room.ceremony, isInstant);
  else view.stage.value = 'match';
}
