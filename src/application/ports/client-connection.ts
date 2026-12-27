import type { ServerMessage } from '../contracts/server-message.ts';

export interface ClientConnection {
  send(message: ServerMessage): void;
}
