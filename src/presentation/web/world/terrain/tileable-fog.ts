const SEED = 7919;
const GENERATOR_MULTIPLIER = 48271;
const GENERATOR_MODULUS = 2147483647;
const BROADEST_OCTAVE_CELLS = 4;
const OCTAVE_FALLOFF = 0.56;
const CONTRAST = 1.75;

type Random = () => number;

function createRepeatableRandom(): Random {
  let state = SEED;
  return () => {
    state = (state * GENERATOR_MULTIPLIER) % GENERATOR_MODULUS;
    return state / GENERATOR_MODULUS;
  };
}

const smooth = (fraction: number): number => fraction ** 2 * (3 - 2 * fraction);

class TileableLattice {
  private readonly cells: number;
  private readonly nodes: Float32Array;

  constructor(cells: number, random: Random) {
    this.cells = cells;
    this.nodes = Float32Array.from({ length: cells * cells }, random);
  }

  sample(u: number, v: number): number {
    const x = u * this.cells;
    const y = v * this.cells;
    const column = Math.floor(x);
    const row = Math.floor(y);
    const across = smooth(x - column);
    const down = smooth(y - row);
    const upper = this.node(column, row) * (1 - across) + this.node(column + 1, row) * across;
    const lower = this.node(column, row + 1) * (1 - across) + this.node(column + 1, row + 1) * across;
    return upper * (1 - down) + lower * down;
  }

  private node(column: number, row: number): number {
    return this.nodes[(row % this.cells) * this.cells + (column % this.cells)];
  }
}

function addOctave(noise: Float32Array, side: number, lattice: TileableLattice, strength: number): void {
  for (let row = 0; row < side; row++)
    for (let column = 0; column < side; column++)
      noise[row * side + column] += lattice.sample(column / side, row / side) * strength;
}

const stretchContrast = (value: number): number => Math.max(0, Math.min(1, 0.5 + (value - 0.5) * CONTRAST));

export function createTileableFog(side: number): Float32Array {
  const fog = new Float32Array(side * side);
  const random = createRepeatableRandom();
  let totalStrength = 0;
  let strength = 1;
  for (let cells = BROADEST_OCTAVE_CELLS; cells <= side / 2; cells *= 2) {
    addOctave(fog, side, new TileableLattice(cells, random), strength);
    totalStrength += strength;
    strength *= OCTAVE_FALLOFF;
  }
  return fog.map((value) => stretchContrast(value / totalStrength));
}
