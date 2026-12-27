import type { Clock } from '#application/ports/clock.ts';

const BURST_MESSAGES = 40;
const MESSAGES_PER_SECOND = 15;

export class MessageBudget {
  private readonly clock: Clock;
  private balance = BURST_MESSAGES;
  private lastSpentAt: number;

  constructor(clock: Clock) {
    this.clock = clock;
    this.lastSpentAt = clock.now();
  }

  spend(): boolean {
    const now = this.clock.now();
    const refill = ((now - this.lastSpentAt) / 1000) * MESSAGES_PER_SECOND;
    this.balance = Math.min(BURST_MESSAGES, this.balance + refill) - 1;
    this.lastSpentAt = now;
    return this.balance >= 0;
  }
}
