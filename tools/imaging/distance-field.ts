import { columnsOf, rowsOf, type GridLine, type GridSize } from './grid.ts';

export interface DistanceField {
  readonly distances: Float32Array;
  readonly nearestCells: Int32Array;
}

const FAR_AWAY = 1e12;

class ParabolaEnvelope {
  private readonly heights: Float64Array;
  private readonly sources: Int32Array;
  private readonly vertices: Int32Array;
  private readonly boundaries: Float64Array;

  constructor(longestLine: number) {
    this.heights = new Float64Array(longestLine);
    this.sources = new Int32Array(longestLine);
    this.vertices = new Int32Array(longestLine);
    this.boundaries = new Float64Array(longestLine + 1);
  }

  sweep(squaredDistances: Float64Array, nearestCells: Int32Array, line: GridLine): void {
    this.load(squaredDistances, nearestCells, line);
    this.build(line.length);
    this.sample(squaredDistances, nearestCells, line);
  }

  private load(squaredDistances: Float64Array, nearestCells: Int32Array, { start, stride, length }: GridLine): void {
    for (let i = 0; i < length; i++) {
      this.heights[i] = squaredDistances[start + i * stride];
      this.sources[i] = nearestCells[start + i * stride];
    }
  }

  private build(length: number): void {
    const { vertices, boundaries } = this;
    let last = 0;
    vertices[0] = 0;
    boundaries[0] = -Infinity;
    boundaries[1] = Infinity;
    for (let vertex = 1; vertex < length; vertex++) {
      let boundary = this.intersection(vertices[last], vertex);
      while (boundary <= boundaries[last]) {
        last--;
        boundary = this.intersection(vertices[last], vertex);
      }
      last++;
      vertices[last] = vertex;
      boundaries[last] = boundary;
      boundaries[last + 1] = Infinity;
    }
  }

  private intersection(left: number, right: number): number {
    const { heights } = this;
    return (heights[right] + right * right - (heights[left] + left * left)) / (2 * right - 2 * left);
  }

  private sample(squaredDistances: Float64Array, nearestCells: Int32Array, { start, stride, length }: GridLine): void {
    let parabola = 0;
    for (let i = 0; i < length; i++) {
      while (this.boundaries[parabola + 1] < i) parabola++;
      const vertex = this.vertices[parabola];
      squaredDistances[start + i * stride] = (i - vertex) * (i - vertex) + this.heights[vertex];
      nearestCells[start + i * stride] = this.sources[vertex];
    }
  }
}

export function distanceField(size: GridSize, isMarked: (cell: number) => boolean): DistanceField {
  const cells = size.width * size.height;
  const squaredDistances = new Float64Array(cells);
  const nearestCells = new Int32Array(cells);
  for (let cell = 0; cell < cells; cell++) {
    squaredDistances[cell] = isMarked(cell) ? 0 : FAR_AWAY;
    nearestCells[cell] = cell;
  }
  const envelope = new ParabolaEnvelope(Math.max(size.width, size.height));
  for (const column of columnsOf(size)) envelope.sweep(squaredDistances, nearestCells, column);
  for (const row of rowsOf(size)) envelope.sweep(squaredDistances, nearestCells, row);
  return { distances: new Float32Array(squaredDistances.map(Math.sqrt)), nearestCells };
}
