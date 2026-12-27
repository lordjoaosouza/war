import { Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface DieFace {
  readonly value: number;
  readonly normal: Vector3;
}

export const DIE_SIDE = 1.5;

const CORNER_SEGMENTS = 4;
const CORNER_RADIUS = 0.2;

export const FACES_IN_GEOMETRY_ORDER: readonly DieFace[] = [
  { value: 3, normal: new Vector3(1, 0, 0) },
  { value: 4, normal: new Vector3(-1, 0, 0) },
  { value: 1, normal: new Vector3(0, 1, 0) },
  { value: 6, normal: new Vector3(0, -1, 0) },
  { value: 2, normal: new Vector3(0, 0, 1) },
  { value: 5, normal: new Vector3(0, 0, -1) },
];

export const normalOfValue = (value: number): Vector3 =>
  FACES_IN_GEOMETRY_ORDER.find((face) => face.value === value)!.normal;

export const createDieGeometry = (): RoundedBoxGeometry =>
  new RoundedBoxGeometry(DIE_SIDE, DIE_SIDE, DIE_SIDE, CORNER_SEGMENTS, CORNER_RADIUS);
