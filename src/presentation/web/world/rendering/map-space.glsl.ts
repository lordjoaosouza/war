import { MAP_HEIGHT, MAP_WIDTH, WORLD_FRAME } from '../geometry/world-geometry.ts';
import { glsl, glslFloat } from './glsl.ts';
import { SCENE_UNITS_PER_MAP_UNIT } from '../scene-space.ts';

export const MAP_SPACE = glsl`
const float MAP_UNITS_PER_SCENE_UNIT = ${glslFloat(1 / SCENE_UNITS_PER_MAP_UNIT)};
const vec2 MAP_CENTER = vec2(${glslFloat(MAP_WIDTH / 2)}, ${glslFloat(MAP_HEIGHT / 2)});
const vec2 FRAME_CORNER = vec2(${glslFloat(WORLD_FRAME.x)}, ${glslFloat(WORLD_FRAME.y)});
const vec2 FRAME_SIZE = vec2(${glslFloat(WORLD_FRAME.width)}, ${glslFloat(WORLD_FRAME.height)});

vec2 mapFromScene(vec2 scene) {
  return scene * MAP_UNITS_PER_SCENE_UNIT + MAP_CENTER;
}

vec2 textureFromMap(vec2 map) {
  vec2 fraction = (map - FRAME_CORNER) / FRAME_SIZE;
  return vec2(fraction.x, 1.0 - fraction.y);
}
`;
