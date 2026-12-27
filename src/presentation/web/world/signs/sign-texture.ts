import { CanvasTexture, type Texture } from 'three';
import { createDrawingSurface } from '../rendering/drawing-surface.ts';
import { MAP_FONT_FAMILY } from './map-font.ts';

export interface SignLine {
  readonly text: string;
  readonly scale?: number;
  readonly weight?: number;
}

export interface Lettering {
  readonly texture: Texture;
  readonly aspect: number;
  readonly heightInLetters: number;
}

interface PlacedLine {
  readonly text: string;
  readonly font: string;
  readonly baseline: number;
}

const LETTER_PX = 88;
const MARGIN_PX = 26;
const LINE_SPACING = 1.04;
const TOP_TRIM = 0.1;
const BOTTOM_TRIM = 0.2;
const DESCENT = 0.2;
const DEFAULT_WEIGHT = 700;
const ANISOTROPY = 16;

const HALO_CHANNEL = 'rgb(0,255,0)';
const HALO_AND_LETTER_CHANNELS = 'rgb(255,255,0)';
const HALO = { passes: 2, widthPx: 13, blurPx: 16, opacity: 0.6 };

const fontOf = ({ scale = 1, weight = DEFAULT_WEIGHT }: SignLine): string =>
  `${weight} ${Math.round(LETTER_PX * scale)}px ${MAP_FONT_FAMILY}`;

const heightOf = ({ scale = 1 }: SignLine): number => LETTER_PX * LINE_SPACING * scale;

function placeLines(lines: readonly SignLine[]): readonly PlacedLine[] {
  let bottom = MARGIN_PX - LETTER_PX * TOP_TRIM;
  return lines.map((line) => {
    const height = heightOf(line);
    bottom += height;
    return { text: line.text, font: fontOf(line), baseline: bottom - height * DESCENT };
  });
}

function measureWidest(lines: readonly PlacedLine[]): number {
  const { context } = createDrawingSurface(8, 8);
  const widths = lines.map(({ text, font }) => {
    context.font = font;
    return context.measureText(text).width;
  });
  return Math.max(...widths);
}

function drawHalo(context: CanvasRenderingContext2D, lines: readonly PlacedLine[], center: number): void {
  context.strokeStyle = HALO_CHANNEL;
  context.shadowColor = HALO_CHANNEL;
  context.shadowBlur = HALO.blurPx;
  context.globalAlpha = HALO.opacity;
  context.lineWidth = HALO.widthPx;
  for (let pass = 0; pass < HALO.passes; pass++)
    for (const { text, font, baseline } of lines) {
      context.font = font;
      context.strokeText(text, center, baseline);
    }
  context.shadowBlur = 0;
  context.globalAlpha = 1;
}

function drawLetters(context: CanvasRenderingContext2D, lines: readonly PlacedLine[], center: number): void {
  context.fillStyle = HALO_AND_LETTER_CHANNELS;
  for (const { text, font, baseline } of lines) {
    context.font = font;
    context.fillText(text, center, baseline);
  }
}

export function writeLettering(signLines: readonly SignLine[]): Lettering {
  const lines = placeLines(signLines);
  const totalHeight = signLines.map(heightOf).reduce((sum, height) => sum + height, 0);
  const width = Math.ceil(measureWidest(lines) + MARGIN_PX * 2);
  const height = Math.ceil(totalHeight + MARGIN_PX * 2 - LETTER_PX * BOTTOM_TRIM);
  const { canvas, context } = createDrawingSurface(width, height);
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.lineJoin = 'round';
  drawHalo(context, lines, width / 2);
  drawLetters(context, lines, width / 2);
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = ANISOTROPY;
  return { texture, aspect: width / height, heightInLetters: height / LETTER_PX };
}
