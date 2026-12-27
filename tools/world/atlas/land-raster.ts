import { LonLatRaster } from './lon-lat-raster.ts';
import { readLand, type LonLatRing } from './natural-earth.ts';

const LAND = 1;

const CASPIAN_SEA: LonLatRing = [
  [46.6, 45.2], [48.6, 46.8], [52.2, 47.2], [53.6, 45.6], [51.6, 44.6], [51.8, 43.6], [53.2, 42.4], [53.4, 41.2],
  [54.6, 39.6], [54.2, 37], [51.2, 36.4], [48.8, 37.4], [48.4, 39], [49.4, 40.4], [48, 42], [46.8, 43.6],
];

export function rasterizeLand(): LonLatRaster {
  const raster = new LonLatRaster();
  raster.fill(readLand(), LAND);
  raster.eraseInside(CASPIAN_SEA);
  return raster;
}
