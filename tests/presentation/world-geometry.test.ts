import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  OUTLINES,
  stackPosition,
  type MapPoint,
  type Ring,
} from '#presentation/web/world/geometry/world-geometry.ts';

function isInside([x, y]: MapPoint, ring: Ring): boolean {
  let isIn = false;
  for (let i = 0, previous = ring.length - 1; i < ring.length; previous = i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[previous];
    const crosses = y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;
    if (crosses) isIn = !isIn;
  }
  return isIn;
}

test('every territory is drawn inside the map', () => {
  assert.deepEqual(Object.keys(OUTLINES).sort(), [...TERRITORY_IDS].sort());
  for (const [x, y] of TERRITORY_IDS.flatMap((id) => OUTLINES[id].flat(2)))
    assert.ok(x >= 0 && x <= MAP_WIDTH && y >= 0 && y <= MAP_HEIGHT);
});

test('every army stands on its own territory', () => {
  for (const id of TERRITORY_IDS)
    assert.ok(OUTLINES[id].some(([outline]) => isInside(stackPosition(id), outline)), id);
});
