import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { SHADOW_SHIFT_PER_HEIGHT } from '../rendering/cast-shadow.ts';
import type { HeightAt } from '../scene-space.ts';
import type { RibbonPath, RibbonStep } from './ribbon-path.ts';

const THICKNESS = 0.2;
const SHADOW_SPREAD = 1.35;
const SHADOW_HEIGHT = 0.04;
const SEGMENT_TRIANGLES = [0, 2, 1, 1, 2, 3];

type Pair<Value> = readonly [Value, Value];
type StripCoordinates = readonly [traveled: number, across: number, halfWidth: number];

interface StripRow {
  readonly points: Pair<Vector3>;
  readonly coordinates: Pair<StripCoordinates>;
}

function createStrip(rows: readonly StripRow[]): BufferGeometry {
  const positions = rows.flatMap(({ points }) => points.flatMap((point) => point.toArray()));
  const coordinates = rows.flatMap((row) => row.coordinates.flat());
  const indices = rows.slice(1).flatMap((_, segment) => SEGMENT_TRIANGLES.map((vertex) => segment * 2 + vertex));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('strip', new BufferAttribute(new Float32Array(coordinates), 3));
  geometry.setIndex(indices);
  return geometry;
}

const edgesOf = ({ center, across, halfWidth }: RibbonStep): Pair<Vector3> => [
  center.clone().addScaledVector(across, halfWidth),
  center.clone().addScaledVector(across, -halfWidth),
];

const fromEdgeToEdge = ({ traveled, halfWidth }: RibbonStep): Pair<StripCoordinates> => [
  [traveled, 1, halfWidth],
  [traveled, -1, halfWidth],
];

export const createRibbonFace = ({ steps }: RibbonPath): BufferGeometry =>
  createStrip(steps.map((step) => ({ points: edgesOf(step), coordinates: fromEdgeToEdge(step) })));

function nearestEdge(steps: readonly RibbonStep[], lookDirection: Vector3): 0 | 1 {
  const [first, second] = edgesOf(steps[Math.floor(steps.length / 2)]);
  return first.dot(lookDirection) < second.dot(lookDirection) ? 0 : 1;
}

export function createRibbonSide({ steps }: RibbonPath, lookDirection: Vector3, scale: number): BufferGeometry {
  const nearest = nearestEdge(steps, lookDirection);
  const rows = steps.map((step): StripRow => {
    const upper = edgesOf(step)[nearest];
    const lower = upper.clone().setY(upper.y - THICKNESS * scale);
    return {
      points: [upper, lower],
      coordinates: [
        [step.traveled, 0, 0],
        [step.traveled, 1, 0],
      ],
    };
  });
  return createStrip(rows);
}

function castOnGround({ x, y, z }: Vector3, heightAt: HeightAt): Vector3 {
  const height = Math.max(0, y - heightAt(x, z));
  const shadowX = x + height * SHADOW_SHIFT_PER_HEIGHT.x;
  const shadowZ = z + height * SHADOW_SHIFT_PER_HEIGHT.z;
  return new Vector3(shadowX, heightAt(shadowX, shadowZ) + SHADOW_HEIGHT, shadowZ);
}

export function createRibbonShadow({ steps }: RibbonPath, heightAt: HeightAt): BufferGeometry {
  const rows = steps.map((step): StripRow => {
    const center = castOnGround(step.center, heightAt);
    const [first, second] = edgesOf(step);
    const sideways = first
      .sub(second)
      .setY(0)
      .normalize()
      .multiplyScalar(step.halfWidth * SHADOW_SPREAD);
    return {
      points: [center.clone().add(sideways), center.clone().sub(sideways)],
      coordinates: fromEdgeToEdge(step),
    };
  });
  return createStrip(rows);
}
