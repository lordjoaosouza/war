export interface Velocity {
  readonly x: number;
  readonly y: number;
}

const TYPICAL_FRAME_MS = 16;
const MEMORY = 0.6;
const LONGEST_PAUSE_MS = 60;
const SLOWEST_FLICK = 0.15;

export class Momentum {
  private velocity: Velocity = { x: 0, y: 0 };
  private notedAt = 0;

  reset(): void {
    this.velocity = { x: 0, y: 0 };
    this.notedAt = 0;
  }

  note(deltaX: number, deltaY: number): void {
    const now = performance.now();
    const elapsedMs = Math.max(1, now - (this.notedAt || now - TYPICAL_FRAME_MS));
    this.velocity = {
      x: this.velocity.x * MEMORY + (deltaX / elapsedMs) * (1 - MEMORY),
      y: this.velocity.y * MEMORY + (deltaY / elapsedMs) * (1 - MEMORY),
    };
    this.notedAt = now;
  }

  flick(): Velocity | null {
    const { x, y } = this.velocity;
    const isRecent = performance.now() - this.notedAt < LONGEST_PAUSE_MS;
    return isRecent && Math.hypot(x, y) > SLOWEST_FLICK ? { x, y } : null;
  }
}
