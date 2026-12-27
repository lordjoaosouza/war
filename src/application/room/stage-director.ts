import type { Match } from '#domain/match/match.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import type { PlayerCommand } from '../contracts/client-message.ts';
import { NO_EVENTS, type PacedEvents } from '../contracts/paced-events.ts';
import type { RoomRepository } from '../ports/room-repository.ts';
import type { Audience } from './audience.ts';
import type { Client } from './client.ts';
import { dispatchCommand } from './dispatch-command.ts';
import { SNAPSHOT_VERSION, type RoomSnapshot } from './room-snapshot.ts';
import { Lobby } from './seating/lobby.ts';
import { CeremonyStage } from './stages/ceremony-stage.ts';
import { LobbyStage } from './stages/lobby-stage.ts';
import { MatchStage } from './stages/match-stage.ts';
import type { RoomStage } from './stages/room-stage.ts';
import type { RoomServices, StageContext } from './stages/stage-context.ts';

const SNAPSHOT_LIFETIME_MS = 12 * 60 * 60_000;

export class StageDirector implements StageContext {
  readonly services: RoomServices;
  private readonly audience: Audience;
  private readonly repository: RoomRepository;
  private current: RoomStage;

  constructor(services: RoomServices, audience: Audience, repository: RoomRepository) {
    this.services = services;
    this.audience = audience;
    this.repository = repository;
    this.current = this.resumeSavedStage() ?? new LobbyStage(this, this.newLobby());
  }

  get stage(): RoomStage {
    return this.current;
  }

  get emptySince(): number | null {
    return this.audience.emptySince;
  }

  snapshot(): RoomSnapshot {
    return { version: SNAPSHOT_VERSION, savedAt: this.services.clock.now(), ...this.current.snapshot() };
  }

  broadcast(scenes: PacedEvents = NO_EVENTS): void {
    this.audience.informAll(this.current, scenes);
    this.repository.save(this.snapshot());
  }

  review(): void {
    this.current.review();
  }

  deliver(client: Client, command: PlayerCommand): void {
    if (this.audience.has(client)) dispatchCommand(this.current, client, command);
  }

  openLobby(lobby: Lobby = this.newLobby()): void {
    this.current = new LobbyStage(this, lobby);
    this.broadcast();
  }

  startMatch(lobby: Lobby): void {
    const { match, events } = createMatch(lobby.seating.all, this.services.random);
    const stage = new MatchStage(this, lobby, match);
    this.current = stage;
    stage.publish(events);
  }

  holdCeremony(lobby: Lobby, match: Match, startsAt: number): void {
    this.current = new CeremonyStage(this, lobby, match, startsAt);
  }

  private newLobby(): Lobby {
    return Lobby.open(this.services.identities.newRoomId());
  }

  private resumeSavedStage(): RoomStage | null {
    const now = this.services.clock.now();
    const saved = this.repository.load();
    if (!saved || now - saved.savedAt > SNAPSHOT_LIFETIME_MS) return null;
    const lobby = Lobby.restore(saved.lobby, now);
    return saved.match ? new MatchStage(this, lobby, saved.match) : new LobbyStage(this, lobby);
  }
}
