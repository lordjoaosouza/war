import type { IncomingMessage, Server } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocketServer, type RawData, type WebSocket } from 'ws';
import type { ClientMessage } from '#application/contracts/client-message.ts';
import { parseClientMessage } from '#application/contracts/parse-client-message.ts';
import type { ServerMessage } from '#application/contracts/server-message.ts';
import type { Clock } from '#application/ports/clock.ts';
import type { Client } from '#application/room/client.ts';
import type { Room } from '#application/room/room.ts';
import { Heartbeat } from './heartbeat.ts';
import { isSameSite } from './is-same-site.ts';
import { MessageBudget } from './message-budget.ts';
import { serializeMessage } from './serialize-message.ts';

const SOCKET_PATH = '/ws';
const MAXIMUM_CONNECTIONS = 80;
const MAXIMUM_MESSAGE_BYTES = 4096;
const COMPRESSION_THRESHOLD_BYTES = 1024;

const CLOSE_GOING_AWAY = 1001;
const CLOSE_UNREADABLE = 1007;
const CLOSE_POLICY_VIOLATION = 1008;

export interface RoomGatewayOptions {
  readonly room: Room;
  readonly clock: Clock;
  readonly edition: string | null;
  readonly onVisit: (host: string | undefined) => void;
}

export class RoomGateway {
  private readonly room: Room;
  private readonly clock: Clock;
  private readonly edition: string | null;
  private readonly onVisit: (host: string | undefined) => void;
  private readonly sockets = new WebSocketServer({
    noServer: true,
    maxPayload: MAXIMUM_MESSAGE_BYTES,
    perMessageDeflate: { threshold: COMPRESSION_THRESHOLD_BYTES },
  });
  private readonly heartbeat = new Heartbeat(this.sockets.clients);

  constructor({ room, clock, edition, onVisit }: RoomGatewayOptions) {
    this.room = room;
    this.clock = clock;
    this.edition = edition;
    this.onVisit = onVisit;
  }

  attachTo(server: Server): void {
    server.on('upgrade', (request, socket, head) => this.upgrade(request, socket, head));
  }

  close(): void {
    this.heartbeat.stop();
    for (const socket of this.sockets.clients) socket.close(CLOSE_GOING_AWAY, 'server closed');
  }

  terminate(): void {
    for (const socket of this.sockets.clients) socket.terminate();
  }

  private upgrade(request: IncomingMessage, stream: Duplex, head: Buffer): void {
    const isFull = this.sockets.clients.size >= MAXIMUM_CONNECTIONS;
    const isWelcome = request.url === SOCKET_PATH && isSameSite(request, this.room.invite.address) && !isFull;
    if (!isWelcome) return void stream.destroy();
    this.onVisit(request.headers.host);
    this.sockets.handleUpgrade(request, stream, head, (socket) => this.accept(socket));
  }

  private accept(socket: WebSocket): void {
    const send = (message: ServerMessage): void => {
      if (socket.readyState === socket.OPEN) socket.send(serializeMessage(message));
    };
    if (this.edition) send({ type: 'edition', edition: this.edition });
    const client = this.room.connect({ send });
    const budget = new MessageBudget(this.clock);
    this.heartbeat.watch(socket);
    socket.on('error', () => socket.terminate());
    socket.on('close', () => this.room.disconnect(client));
    socket.on('message', (data, isBinary) => {
      if (isBinary || !budget.spend()) return socket.close(CLOSE_POLICY_VIOLATION, 'too many messages');
      this.receive(socket, client, data);
    });
  }

  private receive(socket: WebSocket, client: Client, data: RawData): void {
    let message: ClientMessage;
    try {
      message = parseClientMessage(String(data));
    } catch {
      return socket.close(CLOSE_UNREADABLE, 'unreadable message');
    }
    try {
      this.room.receive(client, message);
    } catch (error) {
      console.error('Could not handle a message:', error);
    }
  }
}
