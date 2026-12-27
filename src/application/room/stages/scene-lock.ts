import type { PacedEvents } from '../../contracts/paced-events.ts';
import { orderHoldTime } from '../../pacing/scene-duration.ts';
import type { Clock } from '../../ports/clock.ts';

export class SceneLock {
  private readonly clock: Clock;
  private releasedAt = 0;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  get remainingMs(): number {
    return Math.max(0, this.releasedAt - this.clock.now());
  }

  hold(scenes: PacedEvents): void {
    this.releasedAt = this.clock.now() + this.remainingMs + orderHoldTime(scenes);
  }
}
