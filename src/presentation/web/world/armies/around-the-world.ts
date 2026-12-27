import type { TerritoryId } from '#domain/board/territories.ts';
import { stackGroundPoint } from '../scene-space.ts';

const LONGEST_DIRECT_DISTANCE = 60;

export const isAroundTheWorld = (from: TerritoryId, to: TerritoryId): boolean =>
  stackGroundPoint(from).distanceTo(stackGroundPoint(to)) > LONGEST_DIRECT_DISTANCE;
