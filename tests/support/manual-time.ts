import type { Clock } from '#application/ports/clock.ts';
import type { Scheduler } from '#application/ports/scheduler.ts';

interface ScheduledTask {
  readonly dueAt: number;
  readonly run: () => void;
}

export class ManualTime implements Clock, Scheduler {
  private current = 1_700_000_000_000;
  private tasks: ScheduledTask[] = [];

  now(): number {
    return this.current;
  }

  after(delayMs: number, run: () => void): void {
    this.tasks.push({ dueAt: this.current + delayMs, run });
  }

  advance(durationMs: number): void {
    this.current += durationMs;
    const due = this.tasks.filter(({ dueAt }) => dueAt <= this.current).toSorted((a, b) => a.dueAt - b.dueAt);
    this.tasks = this.tasks.filter((task) => !due.includes(task));
    for (const { run } of due) run();
  }
}
