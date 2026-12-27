import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, type Texture } from 'three';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { createDrawingSurface } from '../rendering/drawing-surface.ts';

export type GroundShadow = Mesh<PlaneGeometry, MeshBasicMaterial>;

const SIDE = 128;
const CENTER = SIDE / 2;
const SHADOW_COLOR = '#020C16';
const FALLOFF: readonly (readonly [distance: number, opacity: number])[] = [
  [0, 1],
  [0.5, 0.92],
  [0.72, 0.42],
  [1, 0],
];

const SHADOW_PLANE = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
let softSpot: Texture | null = null;

function createSoftSpot(): Texture {
  const { canvas, context } = createDrawingSurface(SIDE, SIDE);
  const falloff = context.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, CENTER);
  for (const [distance, opacity] of FALLOFF) falloff.addColorStop(distance, `rgba(255,255,255,${opacity})`);
  context.fillStyle = falloff;
  context.fillRect(0, 0, SIDE, SIDE);
  return new CanvasTexture(canvas);
}

export function createGroundShadow(): GroundShadow {
  softSpot ??= createSoftSpot();
  const material = new MeshBasicMaterial({
    map: softSpot,
    color: SHADOW_COLOR,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const shadow = new Mesh(SHADOW_PLANE, material);
  shadow.renderOrder = DRAW_ORDER.groundShadows;
  return shadow;
}
