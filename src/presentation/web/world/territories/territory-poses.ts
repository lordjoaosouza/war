import type { Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { SpringPose } from './spring-pose.ts';
import type { TerritoryPieces } from './territory-pieces.ts';

export class TerritoryPoses {
  private readonly onChange: () => void;
  private readonly poses: readonly SpringPose[];
  private readonly posesById: ReadonlyMap<TerritoryId, SpringPose>;
  private settling = false;

  constructor(pieces: TerritoryPieces, onChange: () => void) {
    this.onChange = onChange;
    this.poses = pieces.all.map((piece) => new SpringPose(piece));
    this.posesById = new Map(this.poses.map((pose) => [pose.piece.id, pose]));
  }

  get areSettling(): boolean {
    return this.settling;
  }

  rest(id: TerritoryId, elevation: number, dimming: number): void {
    const pose = this.posesById.get(id)!;
    if (pose.restElevation === elevation && pose.restDimming === dimming) return;
    pose.restElevation = elevation;
    pose.restDimming = dimming;
    this.settling = true;
    this.onChange();
  }

  advance(elapsedMs: number): void {
    if (!this.settling) return;
    let isEveryoneAtRest = true;
    for (const pose of this.poses) {
      const isAtRest = pose.approachRest(elapsedMs);
      isEveryoneAtRest &&= isAtRest;
    }
    this.settling = !isEveryoneAtRest;
  }

  stackTop(id: TerritoryId): Vector3 {
    const { piece, restElevation } = this.posesById.get(id)!;
    const top = piece.stack.group.position.clone();
    top.y += (this.settling ? restElevation : piece.elevation) + piece.stack.height;
    return top;
  }
}
