import { Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { MAP_HEIGHT, MAP_WIDTH, stackPosition, type MapPoint } from './geometry/world-geometry.ts';

export type HeightAt = (sceneX: number, sceneZ: number) => number;

export const SCENE_UNITS_PER_MAP_UNIT = 0.1;
export const MEAN_GROUND_HEIGHT = 0.2;

export const toSceneX = (mapX: number): number => (mapX - MAP_WIDTH / 2) * SCENE_UNITS_PER_MAP_UNIT;

export const toSceneZ = (mapY: number): number => (mapY - MAP_HEIGHT / 2) * SCENE_UNITS_PER_MAP_UNIT;

export const toMapX = (sceneX: number): number => sceneX / SCENE_UNITS_PER_MAP_UNIT + MAP_WIDTH / 2;

export const toMapY = (sceneZ: number): number => sceneZ / SCENE_UNITS_PER_MAP_UNIT + MAP_HEIGHT / 2;

export const toScenePoint = ([x, y]: MapPoint, height = 0): Vector3 => new Vector3(toSceneX(x), height, toSceneZ(y));

export const stackGroundPoint = (territory: TerritoryId): Vector3 => toScenePoint(stackPosition(territory));
