import { LatheGeometry, PlaneGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { memoize } from '../rendering/memoize.ts';

export const TOKEN_RADIUS = 1.02;
export const TOKEN_THICKNESS = 0.27;

const FACE_RADIUS = TOKEN_RADIUS * 0.81;
const FACE_DEPTH = 0.03;
const BEVEL = 0.075;
const PROFILE_SEGMENTS = 40;

const LITTLE_DISORDER = 0.05;
const TOKENS_SHOWN_ONE_BY_ONE = 5;
const TALLEST_STACK = 12;

const TOKEN_PROFILE = [
  new Vector2(0, 0),
  new Vector2(TOKEN_RADIUS - BEVEL, 0),
  new Vector2(TOKEN_RADIUS, BEVEL),
  new Vector2(TOKEN_RADIUS, TOKEN_THICKNESS - BEVEL),
  new Vector2(TOKEN_RADIUS - BEVEL * 0.4, TOKEN_THICKNESS - BEVEL * 0.3),
  new Vector2(TOKEN_RADIUS - BEVEL, TOKEN_THICKNESS),
  new Vector2(FACE_RADIUS + FACE_DEPTH, TOKEN_THICKNESS),
  new Vector2(FACE_RADIUS, TOKEN_THICKNESS - FACE_DEPTH),
  new Vector2(0, TOKEN_THICKNESS - FACE_DEPTH),
];

function createTokenGeometry(): BufferGeometry {
  const geometry = new LatheGeometry(TOKEN_PROFILE, PROFILE_SEGMENTS);
  geometry.computeVertexNormals();
  return geometry;
}

export const TOKEN_GEOMETRY = createTokenGeometry();
export const TOKEN_FACE_GEOMETRY = new PlaneGeometry(FACE_RADIUS * 2, FACE_RADIUS * 2).rotateX(-Math.PI / 2);

export const tokenPlace = (level: number): Vector3 =>
  new Vector3(
    Math.sin(level * 12.9) * LITTLE_DISORDER,
    level * TOKEN_THICKNESS,
    Math.cos(level * 7.3) * LITTLE_DISORDER,
  );

export function visibleTokens(armies: number): number {
  if (armies <= TOKENS_SHOWN_ONE_BY_ONE) return armies;
  const hinted = Math.round(Math.sqrt((armies - TOKENS_SHOWN_ONE_BY_ONE) * 2));
  return Math.min(TALLEST_STACK, TOKENS_SHOWN_ONE_BY_ONE + hinted);
}

export const stackGeometry = memoize((tokens: number): BufferGeometry => {
  const pieces = Array.from({ length: tokens }, (_, level) => {
    const { x, y, z } = tokenPlace(level);
    return TOKEN_GEOMETRY.clone().translate(x, y, z);
  });
  return mergeGeometries(pieces);
});
