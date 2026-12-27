import { join } from 'node:path';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import { LABEL_PLACEMENTS } from '#presentation/web/world/geometry/label-placements.ts';
import { AssetWriter } from '../output/asset-writer.ts';
import type { Report } from '../output/report.ts';
import { writeImages } from './images/write-images.ts';
import { serializeShapes } from './outlines/shapes-document.ts';
import { outlineTerritories } from './outlines/territory-outlines.ts';
import { paintWorld } from './painting/paint-world.ts';
import { sculptRelief } from './relief/sculpt-relief.ts';
import { assertBordersMatchBoard } from './territories/border-check.ts';
import { divideWorld } from './territories/divide-world.ts';
import { landOf } from './territories/territory-map.ts';

export interface WorldGeneration {
  readonly width: number;
  readonly outputRoot: string;
  readonly report: Report;
}

const IMAGES_FOLDER = 'src/presentation/web/world/assets';
const GEOMETRY_FOLDER = 'src/presentation/web/world/geometry';

const STACK_POSITIONS = TERRITORY_IDS.map((territory) => LABEL_PLACEMENTS[territory].stack);

export function generateWorld({ width, outputRoot, report }: WorldGeneration): void {
  const map = divideWorld(width);
  assertBordersMatchBoard(map);
  report('territories');
  const outlines = outlineTerritories(map);
  const relief = sculptRelief(landOf(map), STACK_POSITIONS, report);
  const canvas = paintWorld(relief, report);
  writeImages(new AssetWriter(join(outputRoot, IMAGES_FOLDER), report), map, relief, canvas);
  new AssetWriter(join(outputRoot, GEOMETRY_FOLDER), report).write('shapes.json', serializeShapes(outlines));
}
