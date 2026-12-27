import { currentPlayer, findPlayer, playersInPlay } from '#domain/match/match-queries.ts';
import type { Match, PlayerId } from '#domain/match/match.ts';
import { executeOrder } from '#domain/match/orders/execute-order.ts';
import { playPassiveTurn } from '#domain/match/passive-play/passive-turn.ts';
import { desertMatch } from '#domain/match/turn/desert-match.ts';
import type { PlayerCommandOf } from '../../contracts/client-message.ts';
import type { PacedEvents } from '../../contracts/paced-events.ts';
import type { RoomEvent } from '../../contracts/room-event.ts';
import type { MatchRoomView, SelfView } from '../../contracts/room-view.ts';
import { totalDuration } from '../../pacing/scene-duration.ts';
import { paceEvents } from '../../pacing/scene-pace.ts';
import { matchView } from '../../views/match-view.ts';
import { secretView } from '../../views/secret-view.ts';
import type { Client } from '../client.ts';
import type { StageSnapshot } from '../room-snapshot.ts';
import { RoomViolationError } from '../room-violation-error.ts';
import type { Lobby } from '../seating/lobby.ts';
import type { PersonSeat } from '../seating/seat.ts';
import type { Seating } from '../seating/seating.ts';
import { AbsenceWatch } from './absence-watch.ts';
import { ComputerTurns } from './computer-turns.ts';
import type { CommandHandlers, RoomStage } from './room-stage.ts';
import { SceneLock } from './scene-lock.ts';
import type { StageContext } from './stage-context.ts';

const FORGOTTEN_MATCH_LIMIT_MS = 3 * 60 * 60_000;
const EARLY_ORDER_TOLERANCE_MS = 450;

export class MatchStage implements RoomStage {
  readonly seatings: readonly Seating[];
  readonly commands: CommandHandlers = {
    leave: (client) => this.leave(client),
    reclaimSeat: (client, { player }) => this.reclaimSeat(client, player),
    order: (client, command) => this.receiveOrder(client, command),
  };
  private readonly context: StageContext;
  private readonly lobby: Lobby;
  private readonly match: Match;
  private readonly sceneLock: SceneLock;
  private readonly computers: ComputerTurns;
  private readonly absence = new AbsenceWatch();

  constructor(context: StageContext, lobby: Lobby, match: Match) {
    this.context = context;
    this.lobby = lobby;
    this.match = match;
    this.seatings = [lobby.seating];
    this.sceneLock = new SceneLock(context.services.clock);
    this.computers = new ComputerTurns(context.services, lobby.computers.level);
  }

  view(): MatchRoomView {
    return {
      stage: 'match',
      id: this.lobby.id,
      seats: this.lobby.seatViews(),
      match: matchView(this.match, this.lobby.seating),
      absence: this.absence.view,
    };
  }

  selfView(client: Client): SelfView | null {
    const seat = this.lobby.seating.seatOf(client);
    if (!seat) return null;
    const secrets = secretView(this.match, findPlayer(this.match, seat.id)!);
    return { player: seat.id, isHost: this.lobby.isHost(client), hasNextSeat: false, secrets };
  }

  snapshot(): StageSnapshot {
    return { lobby: this.lobby.snapshot(), match: this.match };
  }

  publish(events: readonly RoomEvent[]): void {
    const scenes = this.pace(events);
    this.sceneLock.hold(scenes);
    this.computers.watch(scenes);
    if (this.match.winner) this.context.holdCeremony(this.lobby, this.match, this.now + totalDuration(scenes));
    this.context.broadcast(scenes);
    if (this.isComputerTurn) this.wakeUpComputer();
    this.context.review();
  }

  review(): void {
    if (this.isForgotten) return this.context.openLobby();
    if (this.sceneLock.remainingMs > 0) return;
    if (this.isComputerTurn) return this.playForComputer();
    const { seating } = this.lobby;
    const seat = seating.findPerson(currentPlayer(this.match).id)!;
    if (!seating.isConnected(seat) && seating.hasSomeoneConnected) return this.waitForReturn(seat);
    if (this.absence.cancel()) this.context.broadcast();
  }

  private get now(): number {
    return this.context.services.clock.now();
  }

  private get isForgotten(): boolean {
    const { emptySince } = this.context;
    return emptySince !== null && this.now - emptySince > FORGOTTEN_MATCH_LIMIT_MS;
  }

  private get isComputerTurn(): boolean {
    return this.lobby.seating.isComputer(currentPlayer(this.match).id);
  }

  private get isLeftToComputers(): boolean {
    return playersInPlay(this.match).every(({ id }) => this.lobby.seating.isComputer(id));
  }

  private pace(events: readonly RoomEvent[]): PacedEvents {
    return paceEvents(events, (player) => this.lobby.seating.isComputer(player));
  }

  private wakeUpComputer(): void {
    this.context.services.scheduler.after(this.computers.remainingMs, () => this.context.review());
  }

  private playForComputer(): void {
    if (this.context.emptySince !== null || !this.computers.isReady) return;
    const order = this.computers.chooseOrder(this.match, this.lobby.seating);
    this.publish(executeOrder(this.match, currentPlayer(this.match).id, order, this.context.services.random));
  }

  private waitForReturn(seat: PersonSeat): void {
    if (!this.absence.isWaitingFor(seat.id)) {
      this.absence.start(seat, this.now);
      return this.context.broadcast();
    }
    if (!this.absence.hasExpired(this.now)) return;
    seat.missedLastTurn = true;
    this.absence.cancel();
    this.publish(playPassiveTurn(this.match, this.context.services.random));
  }

  private receiveOrder(client: Client, command: PlayerCommandOf<'order'>): void {
    const seat = this.lobby.seating.seatOf(client);
    if (!seat) throw new RoomViolationError({ code: 'noMatchRunning' });
    const { remainingMs } = this.sceneLock;
    if (remainingMs > EARLY_ORDER_TOLERANCE_MS) throw new RoomViolationError({ code: 'waitForBoard' });
    const { random, scheduler } = this.context.services;
    if (remainingMs > 0) return scheduler.after(remainingMs, () => this.context.deliver(client, command));
    const events = executeOrder(this.match, seat.id, command.order, random);
    client.send({ type: 'accepted', order: command.number });
    this.publish(events);
  }

  private leave(client: Client): void {
    const { seating } = this.lobby;
    const seat = seating.seatOf(client);
    if (!seat) return;
    seat.tokens = [];
    seating.vacate(seat);
    const events = desertMatch(this.match, seat.id);
    if (this.isLeftToComputers) this.context.openLobby(this.lobby.successor(this.context.services.identities));
    else this.publish(events);
  }

  private reclaimSeat(client: Client, playerId: PlayerId): void {
    const { seating } = this.lobby;
    if (seating.seatOf(client)) return;
    const seat = this.requireReclaimableSeat(playerId);
    const token = this.context.services.identities.newToken();
    seat.tokens.push(token);
    seating.connect(client, seat);
    client.assignToken(token);
    this.context.broadcast(this.pace([{ type: 'playerReturned', player: seat.id }]));
    this.context.review();
  }

  private requireReclaimableSeat(playerId: PlayerId): PersonSeat {
    const seat = this.lobby.seating.findPerson(playerId);
    if (!seat || findPlayer(this.match, playerId)?.deserted) throw new RoomViolationError({ code: 'seatUnavailable' });
    if (this.lobby.seating.isConnected(seat))
      throw new RoomViolationError({ code: 'playerAlreadyBack', player: playerId });
    return seat;
  }
}
