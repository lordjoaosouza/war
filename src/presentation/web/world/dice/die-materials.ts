import { CanvasTexture, MeshPhysicalMaterial, SRGBColorSpace, type Texture } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { ARMY_PALETTE } from '../../shared/theme/army-palette.ts';
import { createDrawingSurface } from '../rendering/drawing-surface.ts';
import { memoize } from '../rendering/memoize.ts';
import { FACES_IN_GEOMETRY_ORDER } from './die-geometry.ts';

type PipPosition = readonly [x: number, y: number];

const FACE_PX = 256;
const ANISOTROPY = 8;
const PIP_RADIUS = 27;
const LONE_PIP_RADIUS = 38;
const PIP_RIM = 2.5;
const LIGHT_PIP = '#FFFFFF';
const ACRYLIC = { roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.12 };

const PIPS_BY_VALUE: Readonly<Record<number, readonly PipPosition[]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.27, 0.27],
    [0.73, 0.73],
  ],
  3: [
    [0.25, 0.25],
    [0.5, 0.5],
    [0.75, 0.75],
  ],
  4: [
    [0.27, 0.27],
    [0.73, 0.27],
    [0.27, 0.73],
    [0.73, 0.73],
  ],
  5: [
    [0.25, 0.25],
    [0.75, 0.25],
    [0.5, 0.5],
    [0.25, 0.75],
    [0.75, 0.75],
  ],
  6: [
    [0.27, 0.22],
    [0.73, 0.22],
    [0.27, 0.5],
    [0.73, 0.5],
    [0.27, 0.78],
    [0.73, 0.78],
  ],
};

const pipColorOn = (color: ArmyColor): string => (color === 'yellow' ? ARMY_PALETTE.yellow.ink : LIGHT_PIP);

function carvePip(context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  const fillDisc = (discRadius: number, fill: string | CanvasGradient): void => {
    context.fillStyle = fill;
    context.beginPath();
    context.arc(x, y, discRadius, 0, Math.PI * 2);
    context.fill();
  };
  const hollow = context.createRadialGradient(x, y, radius * 0.55, x, y, radius);
  hollow.addColorStop(0, 'rgb(10 34 54 / 0)');
  hollow.addColorStop(1, 'rgb(10 34 54 / 0.34)');
  fillDisc(radius + PIP_RIM, 'rgb(0 0 0 / 0.3)');
  fillDisc(radius, color);
  fillDisc(radius, hollow);
}

function createFaceTexture(value: number, color: ArmyColor): Texture {
  const { canvas, context } = createDrawingSurface(FACE_PX, FACE_PX);
  context.fillStyle = ARMY_PALETTE[color].paint;
  context.fillRect(0, 0, FACE_PX, FACE_PX);
  const radius = value === 1 ? LONE_PIP_RADIUS : PIP_RADIUS;
  for (const [x, y] of PIPS_BY_VALUE[value]) carvePip(context, x * FACE_PX, y * FACE_PX, radius, pipColorOn(color));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = ANISOTROPY;
  return texture;
}

export const dieMaterials = memoize((color: ArmyColor): MeshPhysicalMaterial[] =>
  FACES_IN_GEOMETRY_ORDER.map(
    ({ value }) => new MeshPhysicalMaterial({ ...ACRYLIC, map: createFaceTexture(value, color) }),
  ),
);

export const createBlankDieMaterial = (color: ArmyColor): MeshPhysicalMaterial =>
  new MeshPhysicalMaterial({ ...ACRYLIC, color: ARMY_PALETTE[color].paint });
