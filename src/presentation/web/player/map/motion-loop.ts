export class MotionLoop {
  private request = 0;

  start(step: (now: number) => boolean): void {
    this.stop();
    const run = (now: number): void => {
      if (step(now)) this.request = requestAnimationFrame(run);
    };
    this.request = requestAnimationFrame(run);
  }

  stop(): void {
    cancelAnimationFrame(this.request);
  }
}
