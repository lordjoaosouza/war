import { once } from 'node:events';
import { WebSocket } from 'ws';
import type { ServerMessage } from '#application/contracts/server-message.ts';

export type ServerMessageOf<Type extends ServerMessage['type']> = Extract<ServerMessage, { type: Type }>;

export class SocketClient {
  private readonly socket: WebSocket;
  private readonly received: ServerMessage[] = [];

  constructor(port: number, headers: Readonly<Record<string, string>> = {}) {
    this.socket = new WebSocket(`ws://127.0.0.1:${port}/ws`, { headers });
    this.socket.on('message', (data) => this.received.push(JSON.parse(String(data)) as ServerMessage));
  }

  async opened(): Promise<this> {
    await once(this.socket, 'open');
    return this;
  }

  async refused(): Promise<string> {
    const [error] = (await once(this.socket, 'error')) as [Error];
    return error.message;
  }

  async closed(): Promise<number> {
    const [code] = (await once(this.socket, 'close')) as [number];
    return code;
  }

  send(message: unknown): void {
    this.socket.send(typeof message === 'string' ? message : JSON.stringify(message));
  }

  async next<Type extends ServerMessage['type']>(
    type: Type,
    matches: (message: ServerMessageOf<Type>) => boolean = () => true,
  ): Promise<ServerMessageOf<Type>> {
    const isExpected = (message: ServerMessage): message is ServerMessageOf<Type> =>
      message.type === type && matches(message as ServerMessageOf<Type>);
    let expected = this.received.find(isExpected);
    while (!expected) {
      await once(this.socket, 'message');
      expected = this.received.find(isExpected);
    }
    return expected;
  }

  close(): void {
    this.socket.terminate();
  }
}
