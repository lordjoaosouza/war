import { WebSocket } from 'ws';
import type { ComputerLevel } from '#application/computer/computer-level.ts';
import { ComputerPlayer } from '#application/computer/computer-player.ts';
import { TEMPERAMENTS } from '#application/computer/temperament.ts';
import type { ClientMessage } from '#application/contracts/client-message.ts';
import type { MatchRoomView, RoomStageName, RoomView, SelfView } from '#application/contracts/room-view.ts';
import type { ServerMessage, StateMessage } from '#application/contracts/server-message.ts';
import { orderHoldTime, totalDuration } from '#application/pacing/scene-duration.ts';

export interface BotTempo {
  readonly watchesScenes: boolean;
  readonly startDelayMs: number;
  readonly thinkingMs: readonly [minimum: number, maximum: number];
  readonly rejoinMs: readonly [minimum: number, maximum: number];
}

export const HUMAN_TEMPO: BotTempo = {
  watchesScenes: true,
  startDelayMs: 2500,
  thinkingMs: [500, 1400],
  rejoinMs: [15_000, 24_000],
};

export const FAST_TEMPO: BotTempo = {
  watchesScenes: false,
  startDelayMs: 50,
  thinkingMs: [0, 0],
  rejoinMs: [15_000, 24_000],
};

export interface BotClientOptions {
  readonly address: string;
  readonly name: string;
  readonly level: ComputerLevel;
  readonly tempo: BotTempo;
  readonly playersToStart: number;
  onDisconnected(): void;
  onUnreachable(reason: string): void;
}

type StageReaction = (message: StateMessage, self: SelfView) => void;

const between = ([minimum, maximum]: readonly [number, number]): number =>
  minimum + Math.random() * (maximum - minimum);

export class BotClient {
  private readonly options: BotClientOptions;
  private readonly socket: WebSocket;
  private readonly strategy: ComputerPlayer;
  private readonly reactions: Readonly<Record<RoomStageName, StageReaction>> = {
    lobby: ({ room }, self) => this.startWhenFull(room, self),
    match: (message, self) => this.play(message, self),
    ceremony: (_message, self) => this.joinNextRoom(self),
  };
  private nextAction: NodeJS.Timeout | undefined;
  private nextOrderNumber = 1;
  private joinedRoom: string | null = null;

  constructor(options: BotClientOptions) {
    this.options = options;
    this.strategy = new ComputerPlayer(TEMPERAMENTS[options.level], Math.random);
    this.socket = new WebSocket(options.address);
    this.socket.on('open', () => this.send({ type: 'hello', role: 'player', token: null }));
    this.socket.on('message', (data) => this.receive(JSON.parse(String(data)) as ServerMessage));
    this.socket.on('close', () => options.onDisconnected());
    this.socket.on('error', (error) => options.onUnreachable(error.message));
  }

  private send(message: ClientMessage): void {
    this.socket.send(JSON.stringify(message));
  }

  private receive(message: ServerMessage): void {
    if (message.type === 'rejected') return console.log(`${this.options.name}: ${message.violation.code}`);
    if (message.type !== 'state') return;
    clearTimeout(this.nextAction);
    const { room, self } = message;
    if (self) this.reactions[room.stage](message, self);
    else this.joinOpenLobby(room);
  }

  private actAfter(delayMs: number, message: ClientMessage): void {
    this.nextAction = setTimeout(() => this.send(message), delayMs);
  }

  private joinOpenLobby({ id, stage }: RoomView): void {
    if (stage !== 'lobby' || this.joinedRoom === id) return;
    this.joinedRoom = id;
    this.send({ type: 'join', name: this.options.name, color: null });
  }

  private startWhenFull({ seats }: RoomView, { isHost }: SelfView): void {
    const { playersToStart, tempo } = this.options;
    if (isHost && seats.length >= playersToStart) this.actAfter(tempo.startDelayMs, { type: 'start' });
  }

  private joinNextRoom({ hasNextSeat }: SelfView): void {
    const { name, tempo } = this.options;
    if (!hasNextSeat) this.actAfter(between(tempo.rejoinMs), { type: 'join', name, color: null });
  }

  private play(message: StateMessage, { player, secrets }: SelfView): void {
    const { match } = message.room as MatchRoomView;
    if (!player || !secrets || match.currentPlayer !== player) return;
    const { tempo } = this.options;
    const sceneMs = tempo.watchesScenes ? totalDuration(message) : orderHoldTime(message);
    const order = this.strategy.chooseOrder(match, player, secrets);
    this.actAfter(sceneMs + between(tempo.thinkingMs), { type: 'order', number: this.nextOrderNumber++, order });
  }
}
