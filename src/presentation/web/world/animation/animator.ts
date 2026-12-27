import { easeInOut, type Easing } from './easing.ts';

type AnimationStep = (progress: number) => void;

interface RunningAnimation {
  readonly startedAt: number;
  readonly durationMs: number;
  readonly step: AnimationStep;
  readonly easing: Easing;
  readonly finish: () => void;
}

const SHORTEST_DURATION_MS = 1;

export class Animator {
  speed = 1;
  instant = false;
  onStart: (() => void) | null = null;
  private clockMs = 0;
  private readonly running = new Set<RunningAnimation>();

  get busy(): boolean {
    return this.running.size > 0;
  }

  animate(durationMs: number, step: AnimationStep, easing: Easing = easeInOut): Promise<void> {
    if (this.instant) {
      step(easing(1));
      return Promise.resolve();
    }
    step(easing(0));
    this.onStart?.();
    return new Promise((finish) => {
      this.running.add({
        startedAt: this.clockMs,
        durationMs: Math.max(SHORTEST_DURATION_MS, durationMs),
        step,
        easing,
        finish,
      });
    });
  }

  wait(durationMs: number): Promise<void> {
    return durationMs <= 0 ? Promise.resolve() : this.animate(durationMs, () => {});
  }

  advance(elapsedMs: number): void {
    this.clockMs += elapsedMs * this.speed;
    for (const animation of [...this.running]) {
      const progress = Math.min(1, (this.clockMs - animation.startedAt) / animation.durationMs);
      animation.step(animation.easing(progress));
      if (progress < 1) continue;
      this.running.delete(animation);
      animation.finish();
    }
  }

  finishAll(): void {
    for (const animation of [...this.running]) {
      this.running.delete(animation);
      animation.step(animation.easing(1));
      animation.finish();
    }
  }
}
