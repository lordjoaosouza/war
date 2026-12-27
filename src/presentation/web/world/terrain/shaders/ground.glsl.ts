import { glsl } from '../../rendering/glsl.ts';
import { MAP_SPACE } from '../../rendering/map-space.glsl.ts';
import { HORIZON } from './horizon.glsl.ts';
import { LAND } from './land.glsl.ts';
import { SEA } from './sea.glsl.ts';
import { SWELL } from './swell.glsl.ts';
import { TERRITORY_LOOKUP } from './territory-lookup.glsl.ts';
import { TERRITORY_STATE } from './territory-state.glsl.ts';

const RAISED_BLOCK_SHADOW = glsl`
float raisedBlockShadow(vec2 map) {
  float height = uTallest;
  for (int attempt = 0; attempt < 2; attempt++) {
    vec2 casterPlace = textureFromMap(map - vec2(5.4, 4.6) * height);
    float caster = territoryAt(casterPlace);
    float casterHeight = caster < 0.5 ? 0.0 : territoryState(caster, APPEARANCE_ROW).a;
    if (casterHeight > height * 0.94) {
      return smoothstep(0.0, 3.4, borderDistanceAt(casterPlace)) * min(1.0, height * 2.4);
    }
    height = casterHeight > 0.02 ? casterHeight : height * 0.5;
  }
  return 0.0;
}
`;

export const GROUND_VERTEX = glsl`
${MAP_SPACE}
uniform float uRaise;
varying vec2 vUv;
varying vec2 vMap;
varying vec3 vScene;

void main() {
  vUv = uv;
  vScene = vec3(position.x, position.y + uRaise, position.z);
  vMap = mapFromScene(position.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(vScene, 1.0);
}
`;

export const GROUND_FRAGMENT = glsl`
precision highp float;
uniform sampler2D uColor, uShading, uBorderDistance, uTerritoryIndex, uTerritoryState, uWaves;
uniform float uTime, uCorePaint, uTarget, uMapUnitsPerPixel, uTallest;
uniform vec3 uAbyss;
varying vec2 vUv;
varying vec2 vMap;
varying vec3 vScene;
${MAP_SPACE}
${TERRITORY_STATE}
${TERRITORY_LOOKUP}
${SWELL}
${SEA}
${LAND}
${RAISED_BLOCK_SHADOW}
${HORIZON}

void main() {
  vec2 elected = electTerritoryAndBorder(vUv, borderDistanceAt(vUv));
  float territory = elected.x;
  float border = elected.y;
  bool isWholeGround = uTarget < 0.0;
  if (uTarget > 0.0 && territory != uTarget) discard;
  float sea = territory < 0.5 ? 1.0 : 0.0;

  Swell swell = swellAt(vScene.xz);
  vec2 refractedPlace = vUv + swell.slope * 0.0011 * sea * smoothstep(0.4, 5.0, border);
  vec3 color = texture2D(uColor, refractedPlace).rgb;
  float light = texture2D(uShading, refractedPlace).r * 1.9922;
  float strokeWidth = max(0.42, uMapUnitsPerPixel * 0.85);

  if (sea > 0.5) color = shadeSea(color, light, vScene, border, strokeWidth, swell);
  else color = shadeLand(color, light, vMap, territory, border, strokeWidth, swell);

  if (isWholeGround && uTallest > 0.02) color *= 1.0 - 0.56 * raisedBlockShadow(vMap);
  float distanceBeyondMap = length(vScene.xz * vec2(0.80, 1.32)) - 46.0;
  if (isWholeGround && distanceBeyondMap > 0.0) color = coverWithClouds(color, vScene.xz, distanceBeyondMap);
  gl_FragColor = vec4(sinkIntoAbyss(color, vScene.xz), 1.0);
}
`;
