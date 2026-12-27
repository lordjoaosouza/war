export class BackgroundTasks {
  private readonly pending = new Set<Promise<unknown>>();

  track(task: Promise<unknown>): void {
    this.pending.add(task);
    void task
      .catch((error: unknown) => console.error('A movement on the board failed:', error))
      .finally(() => this.pending.delete(task));
  }

  async settled(): Promise<void> {
    await Promise.allSettled(this.pending);
  }
}
