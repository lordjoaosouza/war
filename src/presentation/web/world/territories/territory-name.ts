import type { Mesh, Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { TOKEN_RADIUS } from '../armies/token-geometry.ts';
import { DEFAULT_LABEL_OFFSET_Y, DEFAULT_LABEL_SIZE, LABEL_PLACEMENTS } from '../geometry/label-placements.ts';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { SCENE_UNITS_PER_MAP_UNIT } from '../scene-space.ts';
import type { SignLine } from '../signs/sign-texture.ts';
import { Sign, type SignVisibility } from '../signs/sign.ts';

const HEIGHT_ABOVE_GROUND = 0.05;
const BESIDE_THE_STACK = 2;
const BELOW_THE_STACK = 1;
const FADE_WHEN_DIMMED = 0.4;

const NAME_LOOK = { letterColor: '#F3F7F6', haloColor: '#0A2236', drawOrder: DRAW_ORDER.territoryNames, opacity: 1 };

const toLines = (texts: readonly string[]): readonly SignLine[] => texts.map((text) => ({ text }));

export class TerritoryName {
  private readonly sign: Sign;
  private readonly stackPlace: Vector3;
  private readonly offsetX: number;
  private readonly offsetZ: number;
  private stackScale = 1;
  private nameScale = 1;

  constructor(id: TerritoryId, texts: readonly string[], stackPlace: Vector3, visibility: SignVisibility) {
    const { size = DEFAULT_LABEL_SIZE, offsetX = 0, offsetY = DEFAULT_LABEL_OFFSET_Y } = LABEL_PLACEMENTS[id];
    this.sign = new Sign(toLines(texts), { ...NAME_LOOK, letterSize: size }, visibility);
    this.stackPlace = stackPlace;
    this.offsetX = offsetX * SCENE_UNITS_PER_MAP_UNIT;
    this.offsetZ = offsetY * SCENE_UNITS_PER_MAP_UNIT;
    this.mesh.position.y = stackPlace.y + HEIGHT_ABOVE_GROUND;
    this.growAwayFromTheStack();
  }

  get mesh(): Mesh {
    return this.sign.mesh;
  }

  scaleTo(stackScale: number, nameScale: number): void {
    this.stackScale = stackScale;
    this.nameScale = nameScale;
    this.growAwayFromTheStack();
  }

  rewrite(texts: readonly string[]): void {
    this.sign.rewrite(toLines(texts));
    this.growAwayFromTheStack();
  }

  dim(dimming: number): void {
    this.sign.setOpacity(1 - dimming * FADE_WHEN_DIMMED);
  }

  private growAwayFromTheStack(): void {
    const stackGrowth = (this.stackScale - 1) * TOKEN_RADIUS;
    const isBeside = Math.abs(this.offsetX) > BESIDE_THE_STACK;
    const isBelow = this.offsetZ > BELOW_THE_STACK;
    const sideways = (this.nameScale - 1) * (this.sign.width / 2) + (isBelow ? 0 : stackGrowth);
    const downwards = (this.nameScale - 1) * (this.sign.height / 2) + stackGrowth;
    this.mesh.scale.setScalar(this.nameScale);
    this.mesh.position.x = this.stackPlace.x + this.offsetX + (isBeside ? Math.sign(this.offsetX) * sideways : 0);
    this.mesh.position.z = this.stackPlace.z + this.offsetZ + (isBelow ? downwards : 0);
  }
}
