import { signal } from '@preact/signals';
import type { ClientMessage, ClientRole, PlayerCommand } from '#application/contracts/client-message.ts';
import type { ServerMessage, StateMessage } from '#application/contracts/server-message.ts';
import type { Violation } from '#application/contracts/violation.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { deviceStorage, STORAGE_KEYS } from '../storage/browser-storage.ts';
import { Heartbeat } from './heartbeat.ts';
import { OrderLedger } from './order-ledger.ts';
import { shouldReloadFor } from './page-edition.ts';
import { ReconnectingSocket } from './reconnecting-socket.ts';
import { ServerClock } from './server-clock.ts';
import { watchPageReturn } from './watch-page-return.ts';

const STALE_AFTER_HIDDEN_MS = 4000;

export type ConnectionStatus = 'connecting' | 'connected' | 'dropped';

export interface Rejection {
  readonly violation: Violation;
  readonly receivedAt: number;
}

export type StateListener = (message: StateMessage, isResumption: boolean) => void;

type ServerMessageOf<Type extends ServerMessage['type']> = Extract<ServerMessage, { type: Type }>;

type MessageHandlers = {
  readonly [Type in ServerMessage['type']]: (message: ServerMessageOf<Type>) => void;
};

const serverAddress = (): string => `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;

export class ServerConnection {
  readonly status = signal<ConnectionStatus>('connecting');
  readonly rejection = signal<Rejection | null>(null);
  readonly clock = new ServerClock();

  private readonly role: ClientRole;
  private readonly onState: StateListener;
  private readonly orders = new OrderLedger();
  private readonly socket: ReconnectingSocket;
  private readonly heartbeat: Heartbeat;
  private readonly stopWatchingPage: () => void;
  private isAwaitingResumption = false;

  private readonly handlers: MessageHandlers = {
    state: (message) => this.receiveState(message),
    edition: ({ edition }) => this.replaceOutdatedPage(edition),
    token: ({ token }) => void deviceStorage.write(STORAGE_KEYS.sessionToken, token),
    accepted: ({ order }) => this.orders.settle(order, true),
    rejected: ({ order, violation }) => this.receiveRejection(order, violation),
    pong: () => {},
  };

  constructor(role: ClientRole, onState: StateListener) {
    this.role = role;
    this.onState = onState;
    this.socket = new ReconnectingSocket(serverAddress(), {
      onOpen: () => this.greet(),
      onMessage: (text) => this.receive(JSON.parse(text) as ServerMessage),
      onDrop: () => this.noteDrop(),
    });
    this.heartbeat = new Heartbeat({
      ping: () => this.transmit({ type: 'ping', sentAt: Date.now() }),
      onSilence: () => this.socket.connect(),
    });
    this.stopWatchingPage = watchPageReturn((hiddenForMs) => this.resume(hiddenForMs));
    this.socket.connect();
  }

  send(command: PlayerCommand): void {
    this.dismissRejection();
    this.transmit(command);
  }

  order(order: Order): Promise<boolean> {
    if (!this.socket.isOpen) return Promise.resolve(false);
    const { number, outcome } = this.orders.open();
    this.send({ type: 'order', number, order });
    return outcome;
  }

  dismissRejection(): void {
    this.rejection.value = null;
  }

  close(): void {
    this.stopWatchingPage();
    this.heartbeat.stop();
    this.socket.close();
  }

  private transmit(message: ClientMessage): void {
    this.socket.send(JSON.stringify(message));
  }

  private receive<Type extends ServerMessage['type']>(message: ServerMessageOf<Type>): void {
    this.heartbeat.noteAnswer();
    this.handlers[message.type as Type](message);
  }

  private greet(): void {
    this.introduce();
    this.heartbeat.start();
  }

  private introduce(): void {
    this.isAwaitingResumption = true;
    const token = this.role === 'player' ? deviceStorage.read(STORAGE_KEYS.sessionToken) : null;
    this.transmit({ type: 'hello', role: this.role, token });
  }

  private resume(hiddenForMs: number): void {
    if (this.socket.isOpen) {
      if (hiddenForMs > STALE_AFTER_HIDDEN_MS) this.introduce();
    } else if (!this.socket.isConnecting) this.socket.connect();
  }

  private noteDrop(): void {
    this.heartbeat.stop();
    this.status.value = 'dropped';
    this.orders.abandonAll();
  }

  private receiveState(message: StateMessage): void {
    this.clock.synchronize(message.now);
    const isResumption = this.isAwaitingResumption;
    const isStaleScene = isResumption && message.events.length > 0;
    if (isStaleScene) return;
    this.isAwaitingResumption = false;
    this.status.value = 'connected';
    this.onState(message, isResumption);
  }

  private receiveRejection(order: number | null, violation: Violation): void {
    this.rejection.value = { violation, receivedAt: Date.now() };
    if (order !== null) this.orders.settle(order, false);
  }

  private replaceOutdatedPage(edition: string): void {
    if (!shouldReloadFor(edition)) return;
    this.close();
    location.reload();
  }
}
