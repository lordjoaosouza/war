import type { Animator } from '../../world/animation/animator.ts';

const UNHURRIED = 1;
const DEFAULT_HASTE = 8;
const CLEARING_SPEED = 10;

interface Silenceable {
  isSuspended: boolean;
}

export class Tempo {
  private readonly animators: readonly Animator[];
  private readonly sounds: Silenceable;
  private haste = DEFAULT_HASTE;

  constructor(animators: readonly Animator[], sounds: Silenceable) {
    this.animators = animators;
    this.sounds = sounds;
  }

  run(speed = UNHURRIED): void {
    for (const animator of this.animators) animator.speed = speed;
  }

  hurry(): void {
    if (this.haste > UNHURRIED) this.run(this.haste);
  }

  rushToClear(): void {
    this.run(CLEARING_SPEED);
  }

  allowHaste(haste = DEFAULT_HASTE): void {
    this.haste = haste;
  }

  forbidHaste(): void {
    this.haste = UNHURRIED;
  }

  startSkipping(): void {
    this.setInstant(true);
    for (const animator of this.animators) animator.finishAll();
  }

  stopSkipping(): void {
    this.setInstant(false);
  }

  private setInstant(isInstant: boolean): void {
    this.sounds.isSuspended = isInstant;
    for (const animator of this.animators) animator.instant = isInstant;
  }
}
