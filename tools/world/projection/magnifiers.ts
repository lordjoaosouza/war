import type { Degrees, LonLat } from '../geography/units.ts';
import { longitudeScale } from './longitude-scale.ts';

interface Magnifier {
  readonly center: LonLat;
  readonly radius: Degrees;
  readonly zoom: number;
}

const ISLAND_MAGNIFIERS: Readonly<Record<string, Magnifier>> = {
  iceland: { center: [-18.6, 65], radius: 7.6, zoom: 2.05 },
  japan: { center: [137.5, 37], radius: 10.5, zoom: 1.7 },
  newGuinea: { center: [143, -5.5], radius: 12, zoom: 1.25 },
  greatBritain: { center: [-4, 54.6], radius: 7.2, zoom: 1.22 },
  madagascar: { center: [46.8, -19], radius: 10, zoom: 1.3 },
};

const MAGNIFIERS = Object.values(ISLAND_MAGNIFIERS);

function lookThrough(point: LonLat, { center, radius, zoom }: Magnifier): LonLat {
  const scale = longitudeScale(center[1]);
  const offsetX = (point[0] - center[0]) * scale;
  const offsetY = point[1] - center[1];
  const distance = Math.hypot(offsetX, offsetY);
  if (distance >= radius) return point;
  const fromCenter = distance / radius;
  const shrink = 1 / zoom + (1 - 1 / zoom) * fromCenter * fromCenter * fromCenter;
  return [center[0] + (offsetX * shrink) / scale, center[1] + offsetY * shrink];
}

export const magnifyIslands = (point: LonLat): LonLat => MAGNIFIERS.reduce(lookThrough, point);
