import type { ClientRole } from '../contracts/client-message.ts';
import type { ServerMessage } from '../contracts/server-message.ts';
import type { ClientConnection } from '../ports/client-connection.ts';

export class Client {
  role: ClientRole | null = null;
  token: string | null = null;
  private readonly connection: ClientConnection;

  constructor(connection: ClientConnection) {
    this.connection = connection;
  }

  send(message: ServerMessage): void {
    this.connection.send(message);
  }

  assignToken(token: string): void {
    this.token = token;
    this.send({ type: 'token', token });
  }
}
