import { halveByAveraging, halveByPicking } from '../../imaging/bitmap.ts';
import { encodeJpeg } from '../../imaging/jpeg/encode-jpeg.ts';
import { encodePng } from '../../imaging/png/encode-png.ts';
import type { AssetWriter } from '../../output/asset-writer.ts';
import type { Canvas } from '../painting/canvas.ts';
import type { Relief } from '../relief/sculpt-relief.ts';
import type { TerritoryMap } from '../territories/territory-map.ts';
import { drawBorderDistances } from './border-distance-image.ts';
import { drawHeights } from './height-image.ts';
import { drawTerritoryIndex } from './territory-index-image.ts';

const PICTURE_QUALITY = 84;
const SMALL_PICTURE_QUALITY = 80;
const DATA_QUALITY = 90;

export function writeImages(writer: AssetWriter, map: TerritoryMap, relief: Relief, canvas: Canvas): void {
  const territoryIndex = drawTerritoryIndex(map);
  writer.write('color.jpg', encodeJpeg(canvas.color, PICTURE_QUALITY));
  writer.write('shading.jpg', encodeJpeg(canvas.shading, PICTURE_QUALITY));
  writer.write('color-small.jpg', encodeJpeg(halveByAveraging(canvas.color), SMALL_PICTURE_QUALITY));
  writer.write('shading-small.jpg', encodeJpeg(halveByAveraging(canvas.shading), SMALL_PICTURE_QUALITY));
  writer.write('territory-index.png', encodePng(territoryIndex));
  writer.write('territory-index-small.png', encodePng(halveByPicking(territoryIndex)));
  writer.write('border.jpg', encodeJpeg(drawBorderDistances(map), DATA_QUALITY));
  writer.write('height.jpg', encodeJpeg(drawHeights(relief.heights), DATA_QUALITY));
}
