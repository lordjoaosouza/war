import type { Match } from '#domain/match/match.ts';
import type { RandomSource } from '#domain/random/random-source.ts';
import type { PlayerCommand } from '../../contracts/client-message.ts';
import type { RoomEvent } from '../../contracts/room-event.ts';
import type { Clock } from '../../ports/clock.ts';
import type { Identities } from '../../ports/identities.ts';
import type { Scheduler } from '../../ports/scheduler.ts';
import type { Client } from '../client.ts';
import type { Lobby } from '../seating/lobby.ts';

export interface RoomServices {
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly random: RandomSource;
  readonly identities: Identities;
}

export interface StageTransitions {
  openLobby(lobby?: Lobby): void;
  startMatch(lobby: Lobby): void;
  holdCeremony(lobby: Lobby, match: Match, startsAt: number): void;
}

export interface StageContext extends StageTransitions {
  readonly services: RoomServices;
  readonly emptySince: number | null;
  broadcast(events?: readonly RoomEvent[]): void;
  deliver(client: Client, command: PlayerCommand): void;
  review(): void;
}
