import type { GridSize } from '../../imaging/grid.ts';
import { fractalNoise } from '../../imaging/noise/fractal-noise.ts';
import type { Degrees, LonLat } from '../geography/units.ts';
import { toLonLat, WORLD_FRAME } from '../projection/board-projection.ts';
import { longitudeScale } from '../projection/longitude-scale.ts';

export interface Coordinates {
  readonly longitudes: Float32Array;
  readonly latitudes: Float32Array;
}

export interface Warp {
  readonly amplitude: Degrees;
  readonly wavelength: Degrees;
  readonly seed: number;
}

const WARP_OCTAVES = 3;
const LATITUDE_SEED_OFFSET = 50;
const SMALLEST_LONGITUDE_SCALE = 0.3;

const emptyCoordinates = (cells: number): Coordinates => ({
  longitudes: new Float32Array(cells),
  latitudes: new Float32Array(cells),
});

export function sampleCoordinates(
  { width, height }: GridSize,
  lonLatOf: (column: number, row: number) => LonLat,
): Coordinates {
  const coordinates = emptyCoordinates(width * height);
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const [longitude, latitude] = lonLatOf(column, row);
      coordinates.longitudes[row * width + column] = longitude;
      coordinates.latitudes[row * width + column] = latitude;
    }
  }
  return coordinates;
}

export const worldCoordinates = (size: GridSize): Coordinates =>
  sampleCoordinates(size, (column, row) =>
    toLonLat(
      WORLD_FRAME.x + ((column + 0.5) / size.width) * WORLD_FRAME.width,
      WORLD_FRAME.y + ((row + 0.5) / size.height) * WORLD_FRAME.height,
    ),
  );

export function warp({ longitudes, latitudes }: Coordinates, { amplitude, wavelength, seed }: Warp): Coordinates {
  const warped = emptyCoordinates(longitudes.length);
  for (let cell = 0; cell < longitudes.length; cell++) {
    const x = longitudes[cell] / wavelength;
    const y = latitudes[cell] / wavelength;
    const longitudeStretch = 1 / Math.max(SMALLEST_LONGITUDE_SCALE, longitudeScale(latitudes[cell]));
    warped.longitudes[cell] =
      longitudes[cell] + fractalNoise(x, y, seed, WARP_OCTAVES) * amplitude * longitudeStretch;
    warped.latitudes[cell] =
      latitudes[cell] + fractalNoise(x, y, seed + LATITUDE_SEED_OFFSET, WARP_OCTAVES) * amplitude;
  }
  return warped;
}
