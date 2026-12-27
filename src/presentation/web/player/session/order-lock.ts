import { signal } from '@preact/signals';

export class OrderLock {
  readonly isClosed = signal(false);
  private opensAt = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  holdFor(durationMs: number): void {
    if (!durationMs) return;
    const now = performance.now();
    this.opensAt = Math.max(this.opensAt, now) + durationMs;
    this.close();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.open(), this.opensAt - now);
  }

  close(): void {
    this.isClosed.value = true;
  }

  reopenUnlessHeld(): void {
    if (performance.now() >= this.opensAt) this.open();
  }

  release(): void {
    clearTimeout(this.timer);
    this.opensAt = 0;
    this.open();
  }

  private open(): void {
    this.isClosed.value = false;
  }
}
