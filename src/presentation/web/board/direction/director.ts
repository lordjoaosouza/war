import type { RoomEvent, RoomEventType } from '#application/contracts/room-event.ts';
import type { StateMessage } from '#application/contracts/server-message.ts';
import { holdsOrders, orderHoldTime, sceneDuration } from '#application/pacing/scene-duration.ts';
import { cutToRoom } from './room-changes/cut-to-room.ts';
import { followRoom } from './room-changes/follow-room.ts';
import { playScene } from './scenes/play-scene.ts';
import type { Stage } from './stage.ts';
import { Tempo } from './tempo.ts';

const LONGEST_DELAY_MS = 9000;
const ON_TIME_TOLERANCE_MS = 80;
const FASTEST_CATCH_UP = 3;
const REST_AFTER_MS = 5200;
const REST_FLIGHT_MS = 1300;

const HASTE_THAT_STILL_READS: Readonly<Partial<Record<RoomEventType, number>>> = {
  turnStarted: 3,
  cardsTraded: 2.2,
};

interface Act {
  readonly message: StateMessage;
  readonly isCut: boolean;
  readonly dueAt: number;
  remainingHoldMs: number;
}

export class Director {
  private readonly stage: Stage;
  private readonly tempo: Tempo;
  private queue: Act[] = [];
  private isPerforming = false;
  private freeAt = 0;
  private restTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(stage: Stage) {
    this.stage = stage;
    this.tempo = new Tempo([stage.world.animator, stage.dice.animator], stage.sounds);
    stage.camera.showLobby(true);
  }

  receive(message: StateMessage, isResumption: boolean): void {
    this.stage.view.invite.value = message.invite;
    if (isResumption || this.isTooLate()) this.cutTo(message);
    else this.enqueue(message);
    void this.perform();
  }

  dispose(): void {
    clearTimeout(this.restTimer);
    this.stage.announcer.dispose();
    this.stage.celebration.stop();
    this.stage.world.dispose();
    this.stage.dice.dispose();
  }

  private isTooLate(): boolean {
    const [next] = this.queue;
    return next !== undefined && performance.now() - next.dueAt > LONGEST_DELAY_MS;
  }

  private cutTo(message: StateMessage): void {
    this.freeAt = performance.now();
    this.queue = [{ message, isCut: true, dueAt: this.freeAt, remainingHoldMs: 0 }];
    this.tempo.startSkipping();
  }

  private enqueue(message: StateMessage): void {
    const holdMs = orderHoldTime(message);
    this.freeAt = Math.max(this.freeAt, performance.now()) + holdMs;
    this.queue.push({ message, isCut: false, dueAt: this.freeAt, remainingHoldMs: holdMs });
    if (message.events.length) this.tempo.hurry();
  }

  private async perform(): Promise<void> {
    if (this.isPerforming) return;
    this.isPerforming = true;
    clearTimeout(this.restTimer);
    for (let act = this.queue.shift(); act; act = this.queue.shift()) {
      try {
        await this.play(act);
      } catch (error) {
        console.error('A state could not be shown:', error);
      }
    }
    this.isPerforming = false;
    this.tempo.run();
    this.restSoon();
  }

  private async play(act: Act): Promise<void> {
    const { room, events } = act.message;
    if (act.isCut) {
      await this.everythingLanded();
      this.tempo.stopSkipping();
      this.tempo.run();
      return cutToRoom(this.stage, room);
    }
    for (const event of events) {
      if (holdsOrders(event)) {
        this.tempo.rushToClear();
        await this.everythingLanded();
      }
      this.keepPace(act, event);
      await this.playEvent(act, event);
      this.tempo.allowHaste();
    }
    await this.stage.landings.settled();
    if (!this.queue[0]?.isCut) followRoom(this.stage, room);
  }

  private async playEvent({ message }: Act, event: RoomEvent): Promise<void> {
    try {
      await playScene(this.stage, event, { after: message.room, isRushed: this.queue.length > 0 });
    } catch (error) {
      console.error(`The scene of "${event.type}" failed:`, error);
    }
  }

  private keepPace(act: Act, event: RoomEvent): void {
    const { pace } = act.message;
    if (!holdsOrders(event)) {
      this.tempo.allowHaste(HASTE_THAT_STILL_READS[event.type]);
      this.tempo.run(pace);
      if (this.queue.length) this.tempo.hurry();
      return;
    }
    this.tempo.forbidHaste();
    this.tempo.run(pace * this.catchUpSpeed(act));
    act.remainingHoldMs -= sceneDuration(event) / pace;
  }

  private catchUpSpeed({ dueAt, remainingHoldMs }: Act): number {
    const availableMs = dueAt - performance.now();
    if (availableMs >= remainingHoldMs - ON_TIME_TOLERANCE_MS) return 1;
    return Math.min(FASTEST_CATCH_UP, remainingHoldMs / Math.max(availableMs, remainingHoldMs / FASTEST_CATCH_UP));
  }

  private async everythingLanded(): Promise<void> {
    await Promise.all([this.stage.movements.settled(), this.stage.landings.settled()]);
  }

  private restSoon(): void {
    clearTimeout(this.restTimer);
    this.restTimer = setTimeout(() => {
      if (this.isPerforming) return;
      if (this.stage.view.stage.value === 'match') this.stage.battlefield.leave(REST_FLIGHT_MS);
      else this.stage.battlefield.close();
    }, REST_AFTER_MS);
  }
}
