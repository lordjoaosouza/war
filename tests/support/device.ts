import assert from 'node:assert/strict';
import type { ClientRole, PlayerCommand } from '#application/contracts/client-message.ts';
import type { MatchView } from '#application/contracts/match-view.ts';
import type { RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { RoomView, SelfView } from '#application/contracts/room-view.ts';
import type { ServerMessage, StateMessage } from '#application/contracts/server-message.ts';
import type { Violation } from '#application/contracts/violation.ts';
import type { Client } from '#application/room/client.ts';
import type { Room } from '#application/room/room.ts';
import type { Order } from '#domain/match/orders/order.ts';

export class Device {
  readonly received: ServerMessage[] = [];
  token: string | null;
  private readonly room: Room;
  private readonly client: Client;
  private nextOrderNumber = 1;

  constructor(room: Room, role: ClientRole = 'player', token: string | null = null) {
    this.room = room;
    this.token = token;
    this.client = room.connect({ send: (message) => this.receive(message) });
    room.receive(this.client, { type: 'hello', role, token });
  }

  send(command: PlayerCommand): void {
    this.room.receive(this.client, command);
  }

  join(name: string): this {
    this.send({ type: 'join', name, color: null });
    return this;
  }

  give(order: Order): void {
    this.send({ type: 'order', number: this.nextOrderNumber++, order });
  }

  disconnect(): void {
    this.room.disconnect(this.client);
  }

  get state(): StateMessage {
    const state = this.received.findLast((message) => message.type === 'state');
    assert.ok(state, 'no state received');
    return state;
  }

  get view(): RoomView {
    return this.state.room;
  }

  get match(): MatchView {
    assert.ok(this.view.stage !== 'lobby', 'no match on screen');
    return this.view.match;
  }

  get self(): SelfView | null {
    return this.state.self;
  }

  get violation(): Violation | null {
    const last = this.received.at(-1);
    return last?.type === 'rejected' ? last.violation : null;
  }

  hasSeen<Type extends RoomEventType>(
    type: Type,
    matches: (event: RoomEventOf<Type>) => boolean = () => true,
  ): boolean {
    return this.received.some(
      (message) =>
        message.type === 'state' &&
        message.events.some((event) => event.type === type && matches(event as RoomEventOf<Type>)),
    );
  }

  private receive(message: ServerMessage): void {
    const delivered = JSON.parse(JSON.stringify(message)) as ServerMessage;
    this.received.push(delivered);
    if (delivered.type === 'token') this.token = delivered.token;
  }
}
