const LONGEST_STEP_MS = 1500;
const STILL_FRAMES_BEFORE_RESTING = 4;
const RESTING_FRAME_INTERVAL_MS = 30;

const WATCHDOG_INTERVAL_MS = 200;
const LONGEST_SILENCE_MS = 400;

export interface FrameLoopClient {
  isMoving(): boolean;
  advance(elapsedMs: number): void;
  draw(elapsedMs: number, stillFrames: number): void;
}

const IDLE_CLIENT: FrameLoopClient = { isMoving: () => false, advance: () => {}, draw: () => {} };

export class FrameLoop {
  private readonly sleepsWhenStill: boolean;
  private client = IDLE_CLIENT;
  private secondsShown = 0;
  private lastStepMs = 0;
  private lastDrawMs = 0;
  private stillFrames = 0;
  private isAsleep = false;
  private isRunning = true;
  private watchdog: ReturnType<typeof setInterval> | undefined;

  constructor(sleepsWhenStill: boolean) {
    this.sleepsWhenStill = sleepsWhenStill;
  }

  get seconds(): number {
    return this.secondsShown;
  }

  start(client: FrameLoopClient): void {
    this.client = client;
    requestAnimationFrame(this.showFrame);
    if (!this.sleepsWhenStill) this.watchdog = setInterval(this.keepPaceWhileCovered, WATCHDOG_INTERVAL_MS);
  }

  wake(): void {
    this.stillFrames = 0;
    if (!this.isAsleep) return;
    this.isAsleep = false;
    this.lastStepMs = 0;
    requestAnimationFrame(this.showFrame);
  }

  stop(): void {
    this.isRunning = false;
    clearInterval(this.watchdog);
  }

  private readonly showFrame = (nowMs: number): void => {
    if (!this.isRunning) return;
    const isMoving = this.client.isMoving();
    const elapsedMs = this.catchUp(nowMs);
    this.secondsShown += elapsedMs / 1000;
    this.stillFrames = isMoving ? 0 : this.stillFrames + 1;
    const isResting = this.stillFrames > STILL_FRAMES_BEFORE_RESTING;
    this.isAsleep = this.sleepsWhenStill && isResting;
    if (this.isAsleep) return;
    requestAnimationFrame(this.showFrame);
    if (isResting && nowMs - this.lastDrawMs < RESTING_FRAME_INTERVAL_MS) return;
    this.lastDrawMs = nowMs;
    this.client.draw(elapsedMs, this.stillFrames);
  };

  private readonly keepPaceWhileCovered = (): void => {
    const nowMs = performance.now();
    if (nowMs - this.lastStepMs > LONGEST_SILENCE_MS) this.catchUp(nowMs);
  };

  private catchUp(nowMs: number): number {
    const elapsedMs = Math.min(LONGEST_STEP_MS, Math.max(0, nowMs - (this.lastStepMs || nowMs)));
    this.lastStepMs = nowMs;
    this.client.advance(elapsedMs);
    return elapsedMs;
  }
}
