import type { PlayerId } from '#domain/match/match.ts';
import type { PacedEvents } from '../contracts/paced-events.ts';
import type { RoomEvent, RoomEventOf, RoomEventType } from '../contracts/room-event.ts';

const UNHURRIED = 1;
const AMONG_COMPUTERS = 1.5;

const PLAYERS_INVOLVED: { readonly [Type in RoomEventType]?: (event: RoomEventOf<Type>) => readonly PlayerId[] } = {
  dealerChosen: ({ rounds }) => rounds.flat().map(({ player }) => player),
  territoriesDealt: ({ deal }) => deal.map(({ player }) => player),
  battleFought: ({ player, defender }) => [player, defender],
  playerEliminated: ({ player, by }) => [player, by],
};

const playersInvolved = <Type extends RoomEventType>(event: RoomEventOf<Type>): readonly PlayerId[] =>
  PLAYERS_INVOLVED[event.type as Type]?.(event) ?? ('player' in event ? [event.player as PlayerId] : []);

export function paceEvents(events: readonly RoomEvent[], isComputer: (player: PlayerId) => boolean): PacedEvents {
  const isAmongComputers = events.every((event) => playersInvolved(event).every(isComputer));
  return { events, pace: isAmongComputers ? AMONG_COMPUTERS : UNHURRIED };
}
