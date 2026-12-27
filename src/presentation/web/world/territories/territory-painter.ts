import type { Vector3 } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Animator } from '../animation/animator.ts';
import { easeOut } from '../animation/easing.ts';
import { fullBounds, stackPosition } from '../geometry/world-geometry.ts';
import { SCENE_UNITS_PER_MAP_UNIT, stackGroundPoint } from '../scene-space.ts';
import type { TerritoryPieces } from './territory-pieces.ts';

export interface PaintOptions {
  readonly durationMs?: number;
  readonly from?: TerritoryId;
}

interface PaintSpread {
  readonly origin: Vector3;
  readonly reach: number;
}

const FRONT_START = -2;
const FRONT_MARGIN = 5;
const EVERYWHERE = 99;
const LONGEST_SHIFT_TOWARDS_INVADER = { distanceShare: 0.5, reachShare: 0.4 };

function reachFromStack(id: TerritoryId): number {
  const { left, top, right, bottom } = fullBounds([id]);
  const [x, y] = stackPosition(id);
  return Math.hypot(Math.max(x - left, right - x), Math.max(y - top, bottom - y)) * SCENE_UNITS_PER_MAP_UNIT;
}

function planSpread(id: TerritoryId, from: TerritoryId | undefined): PaintSpread {
  const origin = stackGroundPoint(id);
  const reach = reachFromStack(id);
  if (!from) return { origin, reach };
  const towardsInvader = stackGroundPoint(from).sub(origin);
  const { distanceShare, reachShare } = LONGEST_SHIFT_TOWARDS_INVADER;
  towardsInvader.setLength(Math.min(towardsInvader.length() * distanceShare, reach * reachShare));
  return { origin: origin.add(towardsInvader), reach: reach + towardsInvader.length() };
}

export class TerritoryPainter {
  private readonly animator: Animator;
  private readonly pieces: TerritoryPieces;
  private readonly onChange: () => void;

  constructor(animator: Animator, pieces: TerritoryPieces, onChange: () => void) {
    this.animator = animator;
    this.pieces = pieces;
    this.onChange = onChange;
  }

  async paint(id: TerritoryId, owner: ArmyColor | null, options: PaintOptions = {}): Promise<void> {
    const piece = this.pieces.of(id);
    if (piece.owner === owner) return;
    piece.changeOwner(owner);
    this.onChange();
    const { durationMs = 0, from } = options;
    const { origin, reach } = planSpread(id, from);
    const spread = (radius: number): void => {
      const wasRepainted = piece.owner !== owner;
      if (!wasRepainted) piece.land.spreadPaint(origin.x, origin.z, radius);
    };
    if (durationMs) {
      const advanceFront = (progress: number): void => spread(FRONT_START + progress * (reach + FRONT_MARGIN));
      await this.animator.animate(durationMs, advanceFront, easeOut);
    }
    spread(EVERYWHERE);
  }
}
