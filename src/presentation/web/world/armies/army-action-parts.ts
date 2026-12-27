import type { Animator } from '../animation/animator.ts';
import type { TerritoryPieces } from '../territories/territory-pieces.ts';
import type { TerritoryPoses } from '../territories/territory-poses.ts';
import type { FlyingTokens } from './flying-tokens.ts';

export interface ArmyActionParts {
  readonly animator: Animator;
  readonly pieces: TerritoryPieces;
  readonly poses: TerritoryPoses;
  readonly flyingTokens: FlyingTokens;
}
