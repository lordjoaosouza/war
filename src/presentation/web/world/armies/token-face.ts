import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';
import { createDrawingSurface } from '../rendering/drawing-surface.ts';
import { memoize } from '../rendering/memoize.ts';
import { MAP_FONT_FAMILY } from '../signs/map-font.ts';

const SIDE = 256;
const CENTER = SIDE / 2;
const EDGE = 3;
const NUMBER_COLOR = '#0A2236';
const ANISOTROPY = 16;
const LETTER_PX_BY_DIGITS = [186, 164, 124];

function paintEnamel(context: CanvasRenderingContext2D): void {
  const enamel = context.createRadialGradient(SIDE * 0.4, SIDE * 0.34, 10, CENTER, CENTER, SIDE * 0.52);
  enamel.addColorStop(0, '#FFFFFF');
  enamel.addColorStop(0.72, '#F1F5F4');
  enamel.addColorStop(1, '#D3DEE0');
  context.fillStyle = enamel;
  context.beginPath();
  context.arc(CENTER, CENTER, CENTER - EDGE, 0, Math.PI * 2);
  context.fill();
}

function writeNumber(context: CanvasRenderingContext2D, text: string): void {
  const letterPx = LETTER_PX_BY_DIGITS[Math.min(text.length, LETTER_PX_BY_DIGITS.length) - 1];
  context.fillStyle = NUMBER_COLOR;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.font = `850 ${letterPx}px ${MAP_FONT_FAMILY}`;
  const { actualBoundingBoxAscent, actualBoundingBoxDescent } = context.measureText(text);
  context.fillText(text, CENTER, CENTER + (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2);
}

export const tokenFace = memoize((armies: number): Texture => {
  const { canvas, context } = createDrawingSurface(SIDE, SIDE);
  paintEnamel(context);
  writeNumber(context, String(armies));
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = ANISOTROPY;
  texture.colorSpace = SRGBColorSpace;
  return texture;
});
