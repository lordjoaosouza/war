import type { RoomEvent } from '#application/contracts/room-event.ts';
import type { StateMessage } from '#application/contracts/server-message.ts';
import { snapshotOf, type PlayerSnapshot } from './player-snapshot.ts';
import { SceneClock, SceneCut } from './scene-clock.ts';
import type { PhoneStage } from './scenes/phone-scene.ts';
import { playPhoneScene } from './scenes/play-phone-scene.ts';

const PAUSE_BEFORE_CEREMONY_MS = 900;

export interface PlaybackOutput extends Omit<PhoneStage, 'wait'> {
  isCeremonyOnScreen(): boolean;
}

export class EventPlayback {
  private readonly output: PlaybackOutput;
  private readonly stage: PhoneStage;
  private readonly clock = new SceneClock();
  private queue: StateMessage[] = [];
  private isPlaying = false;

  constructor(output: PlaybackOutput) {
    this.output = output;
    this.stage = { ...output, wait: (durationMs) => this.clock.wait(durationMs) };
  }

  enqueue(message: StateMessage): void {
    this.queue.push(message);
    void this.playAll();
  }

  cut(): void {
    this.queue = [];
    this.clock.cutShort();
    this.output.scene.interrupt();
  }

  private async playAll(): Promise<void> {
    if (this.isPlaying) return;
    this.isPlaying = true;
    for (let message = this.queue.shift(); message; message = this.queue.shift()) {
      try {
        await this.play(message);
      } catch (error) {
        if (!(error instanceof SceneCut)) throw error;
      }
    }
    this.isPlaying = false;
  }

  private async play(message: StateMessage): Promise<void> {
    const next = snapshotOf(message);
    this.clock.pace = message.pace;
    for (const event of message.events) await this.playEvent(event, next);
    if (next.room.stage === 'ceremony' && !this.output.isCeremonyOnScreen()) {
      await this.clock.wait(PAUSE_BEFORE_CEREMONY_MS);
    }
    this.output.show(next);
  }

  private async playEvent(event: RoomEvent, next: PlayerSnapshot): Promise<void> {
    try {
      await playPhoneScene(this.stage, event, next);
    } catch (error) {
      if (error instanceof SceneCut) throw error;
      console.error(`The scene of "${event.type}" failed:`, error);
      this.output.scene.interrupt();
    }
  }
}
