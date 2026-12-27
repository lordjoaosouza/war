import type { Scene } from 'three';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { Animator } from '../animation/animator.ts';
import { ArmyStack } from '../armies/army-stack.ts';
import { LABEL_PLACEMENTS } from '../geometry/label-placements.ts';
import type { MapLabels } from '../map-labels.ts';
import { stackGroundPoint } from '../scene-space.ts';
import type { SignVisibility } from '../signs/sign.ts';
import type { Terrain } from '../terrain/terrain.ts';
import { TerritoryName } from './territory-name.ts';
import { TerritoryPiece } from './territory-piece.ts';

const SMALLEST_SCALE_CHANGE = 0.01;

export interface TerritoryPiecesParts {
  readonly scene: Scene;
  readonly terrain: Terrain;
  readonly animator: Animator;
  readonly labels: MapLabels;
  readonly signVisibility: SignVisibility;
  readonly onChange: () => void;
}

export class TerritoryPieces {
  readonly all: readonly TerritoryPiece[];
  private readonly byId: ReadonlyMap<TerritoryId, TerritoryPiece>;
  private readonly onChange: () => void;
  private currentStackScale = 1;

  constructor(parts: TerritoryPiecesParts) {
    this.onChange = parts.onChange;
    this.all = TERRITORY_IDS.map((id) => assemblePiece(id, parts));
    this.byId = new Map(this.all.map((piece) => [piece.id, piece]));
  }

  get stackScale(): number {
    return this.currentStackScale;
  }

  of(id: TerritoryId): TerritoryPiece {
    return this.byId.get(id)!;
  }

  scaleTo(stackScale: number, nameScale: number): void {
    if (Math.abs(stackScale - this.currentStackScale) < SMALLEST_SCALE_CHANGE) return;
    this.currentStackScale = stackScale;
    for (const { stack, name } of this.all) {
      stack.scaleTo(stackScale);
      name.scaleTo(stackScale, nameScale);
    }
    this.onChange();
  }

  relabel(labels: MapLabels): void {
    for (const { id, name } of this.all) name.rewrite(labels.territory(id));
    this.onChange();
  }
}

function assemblePiece(id: TerritoryId, parts: TerritoryPiecesParts): TerritoryPiece {
  const { scene, terrain, animator, labels, signVisibility, onChange } = parts;
  const place = stackGroundPoint(id);
  place.y = terrain.heightAt(place.x, place.z);
  const stack = new ArmyStack(animator, onChange);
  stack.group.position.copy(place);
  const name = new TerritoryName(id, labels.territory(id), place, signVisibility);
  const piece = new TerritoryPiece({ id, land: terrain.createPatch(id), stack, name });
  const nameParent = LABEL_PLACEMENTS[id].overSea ? scene : piece.group;
  nameParent.add(name.mesh);
  piece.group.add(stack.group);
  scene.add(piece.group);
  return piece;
}
