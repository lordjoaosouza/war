import { MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { LobbyRoomView, SelfView } from '../../contracts/room-view.ts';
import type { Client } from '../client.ts';
import type { StageSnapshot } from '../room-snapshot.ts';
import { RoomViolationError } from '../room-violation-error.ts';
import type { Lobby } from '../seating/lobby.ts';
import type { Seating } from '../seating/seating.ts';
import type { CommandHandlers, RoomStage } from './room-stage.ts';
import type { StageContext } from './stage-context.ts';

export class LobbyStage implements RoomStage {
  readonly seatings: readonly Seating[];
  readonly commands: CommandHandlers = {
    join: (client, request) => {
      if (this.lobby.seating.seatOf(client)) return;
      const { identities } = this.context.services;
      this.lobby.join(client, request, { player: identities.newPlayerId(), token: identities.newToken() });
      this.context.broadcast();
    },
    changeColor: (client, { color }) => {
      this.lobby.changeColor(client, color);
      this.context.broadcast();
    },
    leave: (client) => {
      this.lobby.leave(client);
      this.context.broadcast();
    },
    addComputer: (client) =>
      this.changeRoom(client, () => this.lobby.addComputer(this.context.services.identities.newPlayerId())),
    removeComputer: (client) => this.changeRoom(client, () => this.lobby.computers.dismissLast()),
    changeLevel: (client, { level }) => this.changeRoom(client, () => this.lobby.computers.changeLevel(level)),
    start: (client) => this.start(client),
  };
  private readonly context: StageContext;
  private readonly lobby: Lobby;

  constructor(context: StageContext, lobby: Lobby) {
    this.context = context;
    this.lobby = lobby;
    this.seatings = [lobby.seating];
  }

  view(): LobbyRoomView {
    const { id, computers } = this.lobby;
    return { stage: 'lobby', id, seats: this.lobby.seatViews(), computerLevel: computers.level };
  }

  selfView(client: Client): SelfView | null {
    const seat = this.lobby.seating.seatOf(client);
    return seat && { player: seat.id, isHost: this.lobby.isHost(client), hasNextSeat: false, secrets: null };
  }

  review(): void {
    if (this.lobby.releaseAbsentSeats(this.context.services.clock.now())) this.context.broadcast();
  }

  snapshot(): StageSnapshot {
    return { lobby: this.lobby.snapshot(), match: null };
  }

  private requireHost(client: Client): void {
    if (!this.lobby.isHost(client)) throw new RoomViolationError({ code: 'onlyHostDecides' });
  }

  private changeRoom(client: Client, change: () => void): void {
    this.requireHost(client);
    change();
    this.context.broadcast();
  }

  private start(client: Client): void {
    this.requireHost(client);
    if (this.lobby.seating.all.length < MINIMUM_PLAYERS)
      throw new RoomViolationError({ code: 'notEnoughPlayers', minimum: MINIMUM_PLAYERS });
    this.context.startMatch(this.lobby);
  }
}
