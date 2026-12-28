import { NO_INVITE, type Invite } from '../contracts/invite.ts';
import { NO_EVENTS, type PacedEvents } from '../contracts/paced-events.ts';
import type { SelfView } from '../contracts/room-view.ts';
import type { StateMessage } from '../contracts/server-message.ts';
import type { Clock } from '../ports/clock.ts';
import type { Client } from './client.ts';
import type { RoomStage } from './stages/room-stage.ts';

export class Audience {
  invite: Invite = NO_INVITE;
  private readonly clock: Clock;
  private readonly clients = new Set<Client>();
  private leftEmptyAt: number | null;

  constructor(clock: Clock) {
    this.clock = clock;
    this.leftEmptyAt = clock.now();
  }

  get emptySince(): number | null {
    return this.leftEmptyAt;
  }

  has(client: Client): boolean {
    return this.clients.has(client);
  }

  add(client: Client): void {
    this.clients.add(client);
    this.leftEmptyAt = null;
  }

  remove(client: Client): boolean {
    const wasPresent = this.clients.delete(client);
    if (wasPresent && this.clients.size === 0) this.leftEmptyAt = this.clock.now();
    return wasPresent;
  }

  inform(client: Client, stage: RoomStage): void {
    client.send(this.composer(stage, NO_EVENTS)(stage.selfView(client)));
  }

  informAll(stage: RoomStage, scenes: PacedEvents): void {
    const compose = this.composer(stage, scenes);
    const spectatorMessage = compose(null);
    for (const client of this.clients) {
      if (!client.role) continue;
      const self = stage.selfView(client);
      client.send(self ? compose(self) : spectatorMessage);
    }
  }

  private composer(stage: RoomStage, scenes: PacedEvents): (self: SelfView | null) => StateMessage {
    const { clock, invite } = this;
    const shared = { type: 'state', now: clock.now(), room: stage.view(), invite, ...scenes } as const;
    return (self) => ({ ...shared, self });
  }
}
