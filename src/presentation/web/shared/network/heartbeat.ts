const INTERVAL_MS = 8000;
const TOLERATED_SILENCES = 2;

export interface HeartbeatOptions {
  readonly ping: () => void;
  readonly onSilence: () => void;
}

export class Heartbeat {
  private readonly ping: () => void;
  private readonly onSilence: () => void;
  private unanswered = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor({ ping, onSilence }: HeartbeatOptions) {
    this.ping = ping;
    this.onSilence = onSilence;
  }

  start(): void {
    this.stop();
    this.noteAnswer();
    this.timer = setInterval(() => this.beat(), INTERVAL_MS);
  }

  stop(): void {
    clearInterval(this.timer);
  }

  noteAnswer(): void {
    this.unanswered = 0;
  }

  private beat(): void {
    if (document.visibilityState !== 'visible') return;
    this.unanswered += 1;
    if (this.unanswered > TOLERATED_SILENCES) this.onSilence();
    else this.ping();
  }
}
