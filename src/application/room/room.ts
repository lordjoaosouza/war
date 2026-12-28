import type { ClientMessage, HelloMessage } from '../contracts/client-message.ts';
import { isSameInvite, type Invite } from '../contracts/invite.ts';
import type { ClientConnection } from '../ports/client-connection.ts';
import type { Clock } from '../ports/clock.ts';
import type { RoomRepository } from '../ports/room-repository.ts';
import { Audience } from './audience.ts';
import { Client } from './client.ts';
import type { RoomSnapshot } from './room-snapshot.ts';
import { StageDirector } from './stage-director.ts';
import type { RoomServices } from './stages/stage-context.ts';

export class Room {
  private readonly clock: Clock;
  private readonly audience: Audience;
  private readonly director: StageDirector;

  constructor(services: RoomServices, repository: RoomRepository) {
    this.clock = services.clock;
    this.audience = new Audience(services.clock);
    this.director = new StageDirector(services, this.audience, repository);
  }

  get invite(): Invite {
    return this.audience.invite;
  }

  updateInvite(invite: Invite): void {
    if (isSameInvite(invite, this.audience.invite)) return;
    this.audience.invite = invite;
    this.director.broadcast();
  }

  connect(connection: ClientConnection): Client {
    const client = new Client(connection);
    this.audience.add(client);
    return client;
  }

  disconnect(client: Client): void {
    if (!this.audience.remove(client)) return;
    const now = this.clock.now();
    const droppedSeats = this.director.stage.seatings.map((seating) => seating.disconnect(client, now));
    if (droppedSeats.includes(true)) this.director.broadcast();
    this.review();
  }

  receive(client: Client, message: ClientMessage): void {
    if (message.type === 'ping') return client.send({ type: 'pong', sentAt: message.sentAt, now: this.clock.now() });
    if (message.type === 'hello') return this.welcome(client, message);
    if (client.role === 'player') this.director.deliver(client, message);
  }

  review(): void {
    this.director.review();
  }

  snapshot(): RoomSnapshot {
    return this.director.snapshot();
  }

  private welcome(client: Client, { role, token }: HelloMessage): void {
    client.role = role;
    const hasReturned = role === 'player' && token !== null && this.recognize(client, token);
    if (hasReturned) this.director.broadcast();
    else this.audience.inform(client, this.director.stage);
    this.review();
  }

  private recognize(client: Client, token: string): boolean {
    const recognitions = this.director.stage.seatings.map((seating) => seating.recognize(client, token));
    client.token = recognitions.some(({ isKnown }) => isKnown) ? token : null;
    return recognitions.some(({ hasReturned }) => hasReturned);
  }
}
