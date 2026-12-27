import { DataTexture, FloatType, NearestFilter, RGBAFormat, type IUniform } from 'three';

const SLOTS = 64;
const ROWS = 4;
const CHANNELS = 4;
const ALPHA = 3;

const ROW = { paint: 0, previousPaint: 1, paintFront: 2, appearance: 3 } as const;
type Row = keyof typeof ROW;

const FRONT_RADIUS_CHANNEL = 2;
const HEIGHT_CHANNEL = 3;
const FULLY_PAINTED_RADIUS = 999;

export interface PaintChannels {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

const offsetOf = (row: Row, slot: number): number => (ROW[row] * SLOTS + slot) * CHANNELS;

export class TerritoryStateTexture {
  readonly texture: DataTexture;
  readonly tallest: IUniform<number> = { value: 0 };
  private readonly values = new Float32Array(SLOTS * ROWS * CHANNELS);

  constructor() {
    this.texture = new DataTexture(this.values, SLOTS, ROWS, RGBAFormat, FloatType);
    this.texture.minFilter = NearestFilter;
    this.texture.magFilter = NearestFilter;
    for (let slot = 0; slot < SLOTS; slot++)
      this.values[offsetOf('paintFront', slot) + FRONT_RADIUS_CHANNEL] = FULLY_PAINTED_RADIUS;
    this.texture.needsUpdate = true;
  }

  repaint(slot: number, paint: PaintChannels | null): void {
    const current = offsetOf('paint', slot);
    this.values.copyWithin(offsetOf('previousPaint', slot), current, current + CHANNELS);
    if (paint) {
      this.values[current] = paint.r;
      this.values[current + 1] = paint.g;
      this.values[current + 2] = paint.b;
    }
    this.values[current + ALPHA] = paint ? 1 : 0;
    this.texture.needsUpdate = true;
  }

  movePaintFront(slot: number, mapX: number, mapY: number, radius: number): void {
    const offset = offsetOf('paintFront', slot);
    this.values[offset] = mapX;
    this.values[offset + 1] = mapY;
    this.values[offset + FRONT_RADIUS_CHANNEL] = radius;
    this.texture.needsUpdate = true;
  }

  setAppearance(slot: number, highlight: number, dimming: number, flash: number): void {
    const offset = offsetOf('appearance', slot);
    const { values } = this;
    if (values[offset] === highlight && values[offset + 1] === dimming && values[offset + 2] === flash) return;
    values[offset] = highlight;
    values[offset + 1] = dimming;
    values[offset + 2] = flash;
    this.texture.needsUpdate = true;
  }

  setHeight(slot: number, height: number): void {
    const offset = offsetOf('appearance', slot) + HEIGHT_CHANNEL;
    const previous = this.values[offset];
    this.values[offset] = Math.max(0, height);
    if (this.values[offset] === previous) return;
    this.tallest.value = this.findTallest();
    this.texture.needsUpdate = true;
  }

  private findTallest(): number {
    let tallest = 0;
    for (let slot = 0; slot < SLOTS; slot++)
      tallest = Math.max(tallest, this.values[offsetOf('appearance', slot) + HEIGHT_CHANNEL]);
    return tallest;
  }
}
