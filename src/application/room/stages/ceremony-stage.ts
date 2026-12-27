import type { Match } from '#domain/match/match.ts';
import type { CeremonyView } from '../../contracts/ceremony-view.ts';
import type { PlayerCommandOf } from '../../contracts/client-message.ts';
import type { CeremonyRoomView, SelfView } from '../../contracts/room-view.ts';
import { ceremonyView } from '../../views/ceremony-view.ts';
import { matchView } from '../../views/match-view.ts';
import type { Client } from '../client.ts';
import type { StageSnapshot } from '../room-snapshot.ts';
import type { Lobby } from '../seating/lobby.ts';
import type { Seating } from '../seating/seating.ts';
import type { CommandHandlers, RoomStage } from './room-stage.ts';
import type { StageContext } from './stage-context.ts';

export class CeremonyStage implements RoomStage {
  readonly seatings: readonly Seating[];
  readonly commands: CommandHandlers = {
    join: (client, request) => this.joinNextLobby(client, request),
    changeColor: (client, { color }) => {
      this.nextLobby.changeColor(client, color);
      this.context.broadcast();
    },
    leave: (client) => {
      this.nextLobby.leave(client);
      this.context.broadcast();
    },
  };
  private readonly context: StageContext;
  private readonly finishedLobby: Lobby;
  private readonly nextLobby: Lobby;
  private readonly match: Match;
  private readonly ceremony: CeremonyView;

  constructor(context: StageContext, finishedLobby: Lobby, match: Match, startsAt: number) {
    this.context = context;
    this.finishedLobby = finishedLobby;
    this.nextLobby = finishedLobby.successor(context.services.identities);
    this.match = match;
    this.ceremony = ceremonyView(match, startsAt);
    this.seatings = [finishedLobby.seating, this.nextLobby.seating];
  }

  view(): CeremonyRoomView {
    return {
      stage: 'ceremony',
      id: this.finishedLobby.id,
      seats: this.nextLobby.seatViews(),
      match: matchView(this.match, this.finishedLobby.seating),
      ceremony: this.ceremony,
    };
  }

  selfView(client: Client): SelfView | null {
    const seat = this.finishedLobby.seating.seatOf(client);
    const hasNextSeat = this.nextLobby.seating.seatOf(client) !== null;
    if (!seat && !hasNextSeat) return null;
    const lobby = hasNextSeat ? this.nextLobby : this.finishedLobby;
    return { player: seat?.id ?? null, isHost: lobby.isHost(client), hasNextSeat, secrets: null };
  }

  review(): void {
    if (this.context.services.clock.now() < this.ceremony.endsAt) return;
    this.nextLobby.appointHost();
    this.context.openLobby(this.nextLobby);
  }

  snapshot(): StageSnapshot {
    return { lobby: this.nextLobby.snapshot(), match: null };
  }

  private joinNextLobby(client: Client, request: PlayerCommandOf<'join'>): void {
    if (this.nextLobby.seating.seatOf(client)) return;
    const { identities } = this.context.services;
    const tokenInUse = this.finishedLobby.seating.seatOf(client) ? client.token : null;
    const token = tokenInUse ?? identities.newToken();
    this.nextLobby.join(client, request, { player: identities.newPlayerId(), token });
    this.context.broadcast();
  }
}
