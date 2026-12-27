import type { WebGLRenderer } from 'three';

const FULL_PIXEL_RATIO_LIMIT = 2;
const LIGHTWEIGHT_PIXEL_RATIO_LIMIT = 2.5;

const SLOW_FRAME_MS = 40;
const TOLERATED_SLOW_FRAMES = 8;
const LOWEST_MOTION_SHARPNESS = 0.45;
const SHARPNESS_STEP = 0.2;
const SMALLEST_RATIO_CHANGE = 0.01;
const STILL_FRAMES_BEFORE_FULL_SHARPNESS = 3;

export class RenderQuality {
  private readonly renderer: WebGLRenderer;
  private readonly isAdaptive: boolean;
  private readonly pixelRatioLimit: number;
  private motionSharpness = 1;
  private slowFrames = 0;

  constructor(renderer: WebGLRenderer, lightweight: boolean) {
    this.renderer = renderer;
    this.isAdaptive = lightweight;
    this.pixelRatioLimit = lightweight ? LIGHTWEIGHT_PIXEL_RATIO_LIMIT : FULL_PIXEL_RATIO_LIMIT;
  }

  restore(): void {
    this.renderer.setPixelRatio(this.fullPixelRatio);
  }

  adapt(elapsedMs: number, stillFrames: number): void {
    if (!this.isAdaptive) return;
    this.watchPace(elapsedMs);
    const isStill = stillFrames > STILL_FRAMES_BEFORE_FULL_SHARPNESS;
    const pixelRatio = this.fullPixelRatio * (isStill ? 1 : this.motionSharpness);
    const change = Math.abs(pixelRatio - this.renderer.getPixelRatio());
    if (change > SMALLEST_RATIO_CHANGE) this.renderer.setPixelRatio(pixelRatio);
  }

  private get fullPixelRatio(): number {
    return Math.min(window.devicePixelRatio, this.pixelRatioLimit);
  }

  private watchPace(elapsedMs: number): void {
    this.slowFrames = elapsedMs > SLOW_FRAME_MS ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames <= TOLERATED_SLOW_FRAMES || this.motionSharpness <= LOWEST_MOTION_SHARPNESS) return;
    this.motionSharpness -= SHARPNESS_STEP;
    this.slowFrames = 0;
  }
}
