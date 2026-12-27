import type { Degrees, LonLat } from '../geography/units.ts';
import type { LonLatPolygon, LonLatRing } from './natural-earth.ts';
import { firstRowCenteredSouthOf, latitudeOfRow, RASTER_ROWS } from './raster-cells.ts';

export type CrossingsByRow = Map<number, Degrees[]>;

function unrolled(ring: LonLatRing): LonLat[] {
  let offset = 0;
  return ring.map(([longitude, latitude], i) => {
    const step = i === 0 ? 0 : longitude - ring[i - 1][0];
    if (step > 180) offset -= 360;
    if (step < -180) offset += 360;
    return [longitude + offset, latitude];
  });
}

function addEdge(crossings: CrossingsByRow, start: LonLat, end: LonLat): void {
  if (start[1] === end[1]) return;
  const [[northX, northY], [southX, southY]] = start[1] > end[1] ? [start, end] : [end, start];
  const endRow = Math.min(RASTER_ROWS, firstRowCenteredSouthOf(southY));
  for (let row = Math.max(0, firstRowCenteredSouthOf(northY)); row < endRow; row++) {
    const longitude = northX + ((southX - northX) * (latitudeOfRow(row) - northY)) / (southY - northY);
    const rowCrossings = crossings.get(row);
    if (rowCrossings) rowCrossings.push(longitude);
    else crossings.set(row, [longitude]);
  }
}

export function crossingsOf(polygon: LonLatPolygon): CrossingsByRow {
  const crossings: CrossingsByRow = new Map();
  for (const ring of polygon.map(unrolled)) {
    let previous = ring[ring.length - 1];
    for (const current of ring) {
      addEdge(crossings, previous, current);
      previous = current;
    }
  }
  return crossings;
}
