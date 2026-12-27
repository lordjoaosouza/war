export class SceneCut extends Error {}

export class SceneClock {
  pace = 1;
  private readonly pending = new Set<() => void>();

  wait(durationMs: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const cut = (): void => {
        clearTimeout(timer);
        reject(new SceneCut());
      };
      const timer = setTimeout(() => {
        this.pending.delete(cut);
        resolve();
      }, durationMs / this.pace);
      this.pending.add(cut);
    });
  }

  cutShort(): void {
    for (const cut of this.pending) cut();
    this.pending.clear();
  }
}
