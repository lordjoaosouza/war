import type { ArmyColor } from '#domain/army/army-color.ts';

export interface DieRequest {
  readonly value: number;
  readonly color: ArmyColor;
  readonly side: -1 | 1;
}
