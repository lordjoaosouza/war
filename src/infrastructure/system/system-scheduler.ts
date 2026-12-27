import type { Scheduler } from '#application/ports/scheduler.ts';

export const systemScheduler: Scheduler = {
  after(delayMs, task) {
    setTimeout(task, delayMs);
  },
};
