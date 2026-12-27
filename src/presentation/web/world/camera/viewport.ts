export interface CoveredInsets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

const SMALLEST_FREE_SIDE = 80;

export class Viewport {
  private readonly canvas: HTMLCanvasElement;
  private covered: CoveredInsets = { top: 0, right: 0, bottom: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  get width(): number {
    return this.canvas.clientWidth;
  }

  get height(): number {
    return this.canvas.clientHeight;
  }

  get coveredTop(): number {
    return this.covered.top;
  }

  get freeWidth(): number {
    return Math.max(SMALLEST_FREE_SIDE, this.width - this.covered.right);
  }

  get freeHeight(): number {
    return Math.max(SMALLEST_FREE_SIDE, this.height - this.covered.top - this.covered.bottom);
  }

  get aspect(): number {
    return this.freeWidth / this.freeHeight;
  }

  cover(insets: CoveredInsets): boolean {
    const { top, right, bottom } = this.covered;
    if (insets.top === top && insets.right === right && insets.bottom === bottom) return false;
    this.covered = insets;
    return true;
  }
}
