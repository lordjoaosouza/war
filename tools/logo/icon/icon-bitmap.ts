import type { Bitmap } from '../../imaging/bitmap.ts';
import { COLOR_CHANNELS, parseColor } from '../../imaging/color.ts';
import { lerp } from '../../imaging/interpolation.ts';
import { isInsideRing } from '../../imaging/ring.ts';
import { JET_BODY, JET_COCKPIT } from '../jet.ts';
import { ICON_CENTER_Y, ICON_SIDE, SEA_AT_BOTTOM, SEA_AT_TOP } from './icon-design.ts';

const SMALL_ICON = 100;
const SAMPLES_PER_SIDE = 5;
const SAMPLES_PER_SIDE_OF_SMALL_ICON = 8;
const WHITE = 255;

const TOP_COLOR = parseColor(SEA_AT_TOP);
const BOTTOM_COLOR = parseColor(SEA_AT_BOTTOM);

const isInsideJet = (x: number, y: number): boolean =>
  isInsideRing([x, y], JET_BODY) && !isInsideRing([x, y], JET_COCKPIT);

function jetCoverage(column: number, row: number, size: number, samplesPerSide: number): number {
  const fromCenter = (pixel: number, sample: number): number =>
    ((pixel + (sample + 0.5) / samplesPerSide) / size - 0.5) * ICON_SIDE;
  let hits = 0;
  for (let sampleRow = 0; sampleRow < samplesPerSide; sampleRow++) {
    const y = fromCenter(row, sampleRow) + ICON_CENTER_Y;
    for (let sampleColumn = 0; sampleColumn < samplesPerSide; sampleColumn++) {
      if (isInsideJet(fromCenter(column, sampleColumn), y)) hits++;
    }
  }
  return hits / (samplesPerSide * samplesPerSide);
}

export function drawSquareIcon(size: number): Bitmap {
  const samplesPerSide = size < SMALL_ICON ? SAMPLES_PER_SIDE_OF_SMALL_ICON : SAMPLES_PER_SIDE;
  const samples = new Uint8Array(size * size * COLOR_CHANNELS);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const coverage = jetCoverage(column, row, size, samplesPerSide);
      for (let channel = 0; channel < COLOR_CHANNELS; channel++) {
        const sea = lerp(TOP_COLOR[channel], BOTTOM_COLOR[channel], (row + 0.5) / size);
        samples[(row * size + column) * COLOR_CHANNELS + channel] = Math.round(lerp(sea, WHITE, coverage));
      }
    }
  }
  return { width: size, height: size, channels: 3, samples };
}
