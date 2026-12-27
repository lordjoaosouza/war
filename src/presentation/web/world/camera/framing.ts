import type { Vector3 } from 'three';

export interface Framing {
  readonly target: Vector3;
  readonly distance: number;
  readonly elevation: number;
  readonly heading: number;
  readonly sway?: number;
  readonly signVisibility?: number;
  readonly refit?: () => Framing;
}
