export interface Scheduler {
  after(delayMs: number, task: () => void): void;
}
