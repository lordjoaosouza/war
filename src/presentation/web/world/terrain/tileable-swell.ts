const RIPPLES = 26;
const HIGHEST_FREQUENCY = 15;
const FULL_TURN = Math.PI * 2;

interface Ripple {
  readonly cyclesAcross: number;
  readonly cyclesDown: number;
  readonly phase: number;
  readonly strength: number;
}

function repeatableFraction(ripple: number, trait: number): number {
  const value = Math.sin(trait * 127.1 + ripple * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function createRipple(index: number): Ripple {
  const frequency = 1 + Math.floor(repeatableFraction(index, 1) ** 1.6 * HIGHEST_FREQUENCY);
  const heading = repeatableFraction(index, 2) * FULL_TURN;
  const cyclesAcross = Math.round(Math.cos(heading) * frequency);
  const cyclesDown = Math.round(Math.sin(heading) * frequency) || (cyclesAcross ? 0 : 1);
  return {
    cyclesAcross,
    cyclesDown,
    phase: repeatableFraction(index, 3) * FULL_TURN,
    strength: 1 / Math.hypot(cyclesAcross, cyclesDown) ** 1.05,
  };
}

export class TileableSwell {
  readonly heights: Float32Array;
  readonly slopesAcross: Float32Array;
  readonly slopesDown: Float32Array;
  highest = 0;
  steepest = 0;
  private readonly side: number;
  private readonly ripples = Array.from({ length: RIPPLES }, (_, index) => createRipple(index));

  constructor(side: number) {
    this.side = side;
    this.heights = new Float32Array(side * side);
    this.slopesAcross = new Float32Array(side * side);
    this.slopesDown = new Float32Array(side * side);
    for (let row = 0; row < side; row++) for (let column = 0; column < side; column++) this.computePoint(column, row);
  }

  private computePoint(column: number, row: number): void {
    let height = 0;
    let slopeAcross = 0;
    let slopeDown = 0;
    for (const { cyclesAcross, cyclesDown, phase, strength } of this.ripples) {
      const angle = ((column * cyclesAcross + row * cyclesDown) / this.side) * Math.PI * 2 + phase;
      const slope = Math.cos(angle) * strength;
      height += Math.sin(angle) * strength;
      slopeAcross += slope * cyclesAcross;
      slopeDown += slope * cyclesDown;
    }
    const point = row * this.side + column;
    this.heights[point] = height;
    this.slopesAcross[point] = slopeAcross;
    this.slopesDown[point] = slopeDown;
    this.highest = Math.max(this.highest, Math.abs(height));
    this.steepest = Math.max(this.steepest, Math.abs(slopeAcross), Math.abs(slopeDown));
  }
}
